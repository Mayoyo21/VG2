import React, { createContext, useContext, useState, useEffect } from 'react';
import { generateSimulationData } from '../utils/simulation';

const CMSContext = createContext();

export const useCMS = () => {
    const context = useContext(CMSContext);
    if (!context) {
        throw new Error('useCMS must be used within a CMSProvider');
    }
    return context;
};

export const CMSProvider = ({ children }) => {
    const [role, setRole] = useState(null); // 'admin' | 'client' | null
    const [cases, setCases] = useState([]);
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [user, setUser] = useState(null);

    // Initial Load
    useEffect(() => {
        const init = async () => {
            // Check for token
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const res = await fetch('/api/auth/me', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const userData = await res.json();
                        setUser(userData);
                        setRole(userData.role);
                    } else {
                        logout();
                    }
                } catch {
                    logout();
                }
            }

            // Fetch cases and logs
            await fetchCases();
            await fetchLogs();
            setLoading(false);
        };
        init();
    }, []);

    const fetchLogs = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLogs([]);
            return;
        }
        try {
            const response = await fetch('/api/cases/logs', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setLogs(data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const fetchCases = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setCases([]);
            return;
        }
        try {
            const response = await fetch('/api/cases', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setCases(data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const login = async (username, password) => {
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('token', data.token);
                setUser({ username: data.username, role: data.role, client_name: data.client_name });
                setRole(data.role);
                // Immediately fetch cases and logs for the new user
                await fetchCases();
                await fetchLogs();
                return { success: true, role: data.role };
            }
            const errorData = await res.json();
            return { success: false, error: errorData.error || 'Invalid credentials' };
        } catch (err) {
            console.error(err);
            return { success: false, error: 'Network error' };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        setRole(null);
        setCases([]); // CRITICAL: Clear cases on logout
        setLogs([]); // Clear logs on logout
    };

    // Remove legacy local logs persistence as we now use the DB

    const addCase = async (newCase) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch('/api/cases', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newCase)
            });
            if (response.ok) {
                const savedCase = await response.json();
                setCases(prev => [savedCase, ...prev]);
                return true;
            }
        } catch (error) {
            console.error('Error creating case:', error);
        }
        return false;
    };

    const updateCase = async (id, updates) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`/api/cases/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updates)
            });
            if (response.ok) {
                setCases(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
                return true;
            }
        } catch (error) {
            console.error('Error updating case:', error);
        }
        return false;
    };

    const deleteCase = (id) => {
        setCases(prev => prev.filter(c => c.id !== id));
    };


    const addLog = async (caseId, logText, userRole) => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`/api/cases/${caseId}/logs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ text: logText, role: userRole })
            });

            if (response.ok) {
                // Re-fetch logs to get the new entry with timestamp from server (or update optimisticially)
                await fetchLogs();
                return true;
            }
        } catch (error) {
            console.error('Error adding log:', error);
        }
        return false;
    };

    const value = {
        user,
        login,
        logout,
        role,
        setRole,
        cases,
        setCases,
        fetchCases, // Expose fetchCases
        logs,
        addCase,
        updateCase,
        deleteCase,
        addLog,
        loading
    };

    return (
        <CMSContext.Provider value={value}>
            {children}
        </CMSContext.Provider>
    );
};
