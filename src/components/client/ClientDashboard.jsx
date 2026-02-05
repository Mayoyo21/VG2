import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import BCCaseCard from '../admin/BCCaseCard';
import BPCaseCard from '../admin/BPCaseCard';
import DDCaseCard from '../admin/DDCaseCard';

const ClientDashboard = () => {
    const { logout, cases, logs, addLog, user, fetchCases } = useCMS();
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState(null); // 'pending', 'completed', 'flagged', 'overdue'

    // Proactively fetch cases on mount to ensure fresh isolated data
    React.useEffect(() => {
        fetchCases();
    }, []);

    // The client name is now retrieved from the logged-in user context
    const clientName = user?.client_name || "Unknown Client";

    const isCaseOverdue = (c) => {
        const created = new Date(c.createdAt);
        const timelineDays = parseInt(c.timeline);
        let workingDaysAdded = 0;
        let targetDate = new Date(created);
        while (workingDaysAdded < timelineDays) {
            targetDate.setDate(targetDate.getDate() + 1);
            if (targetDate.getDay() !== 0 && targetDate.getDay() !== 6) {
                workingDaysAdded++;
            }
        }
        return new Date() > targetDate;
    };

    const getStatus = (c) => {
        if (c.progress === 100) return 'completed';
        if (isCaseOverdue(c)) return 'overdue';
        return 'pending';
    };

    const isEffectivelyFlagged = (c) => {
        if (c.isFlagged) return true;
        if (c.type === 'Background Check') {
            return (
                c.education?.outcome === 'Fake Certificate' ||
                c.identity?.outcome === 'Inconsistent Details'
            );
        }
        return false;
    };

    // Secondary safety: always filter cases by the user's client_name even if the backend returns more.
    const clientCases = cases.filter(c => c.clientName === clientName);

    let filteredCases = clientCases.filter(c =>
        c.refNumber.toLowerCase().includes(search.toLowerCase()) ||
        (c.firstName && c.firstName.toLowerCase().includes(search.toLowerCase())) ||
        (c.targetName && c.targetName.toLowerCase().includes(search.toLowerCase()))
    );

    if (activeFilter) {
        filteredCases = filteredCases.filter(c => {
            if (activeFilter === 'pending') return getStatus(c) === 'pending';
            if (activeFilter === 'completed') return getStatus(c) === 'completed';
            if (activeFilter === 'flagged') return isEffectivelyFlagged(c);
            if (activeFilter === 'overdue') return getStatus(c) === 'overdue';
            return true;
        });
    }

    const totalCases = clientCases.length;
    const stats = {
        pending: clientCases.filter(c => getStatus(c) === 'pending').length,
        completed: clientCases.filter(c => getStatus(c) === 'completed').length,
        flagged: clientCases.filter(c => isEffectivelyFlagged(c)).length,
        overdue: clientCases.filter(c => getStatus(c) === 'overdue').length,
        total: totalCases
    };

    const getPercentage = (count) => {
        return totalCases > 0 ? Math.round((count / totalCases) * 100) : 0;
    };

    const getCardStyle = (filterType) => ({
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: activeFilter === filterType ? 'scale(1.02)' : 'scale(1)',
        outline: activeFilter === filterType ? '2px solid var(--pml-blue)' : 'none',
        boxShadow: activeFilter === filterType ? '0 8px 16px rgba(0,0,0,0.1)' : '0 4px 6px rgba(0,0,0,0.05)'
    });

    const toggleFilter = (filter) => {
        setActiveFilter(activeFilter === filter ? null : filter);
    };

    return (
        <div className="client-dashboard" style={{ minHeight: '100vh', background: 'var(--pml-beige)' }}>
            <header style={{ padding: '1rem 2rem', background: 'var(--pml-blue)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                    <div style={{ width: '40px', height: '40px', backgroundColor: 'white', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px' }}>
                        <img src="/africa_pattern_secondary.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </div>
                    <h2 style={{ margin: 0 }}>PML AFRICA | Client Portal</h2>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <span>Welcome, <strong>{clientName}</strong></span>
                    <button onClick={logout} style={{ background: 'none', color: 'white', opacity: 0.8 }}>Logout</button>
                </div>
            </header>

            <main className="container" style={{ padding: '2rem' }}>
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <input
                        type="text"
                        placeholder="Search your cases..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}
                    />
                </div>

                <div className="grid" style={{
                    marginBottom: '2rem',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '1rem'
                }}>
                    <div className="card" onClick={() => toggleFilter('pending')} style={{ ...getCardStyle('pending'), borderLeft: '5px solid var(--pml-blue)', padding: '0.8rem 1.2rem' }}>
                        <div className="flex justify-between items-center">
                            <span style={{ fontWeight: '600', opacity: 0.8, fontSize: '0.9rem' }}>Pending</span>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--pml-blue)', lineHeight: '1' }}>{stats.pending}</div>
                                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{getPercentage(stats.pending)}%</div>
                            </div>
                        </div>
                    </div>
                    <div className="card" onClick={() => toggleFilter('completed')} style={{ ...getCardStyle('completed'), borderLeft: '5px solid var(--status-completed)', padding: '0.8rem 1.2rem' }}>
                        <div className="flex justify-between items-center">
                            <span style={{ fontWeight: '600', opacity: 0.8, fontSize: '0.9rem' }}>Completed</span>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--status-completed)', lineHeight: '1' }}>{stats.completed}</div>
                                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{getPercentage(stats.completed)}%</div>
                            </div>
                        </div>
                    </div>
                    <div className="card" onClick={() => toggleFilter('flagged')} style={{ ...getCardStyle('flagged'), borderLeft: '5px solid var(--status-flagged)', padding: '0.8rem 1.2rem' }}>
                        <div className="flex justify-between items-center">
                            <span style={{ fontWeight: '600', opacity: 0.8, fontSize: '0.9rem' }}>Flagged</span>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--status-flagged)', lineHeight: '1' }}>{stats.flagged}</div>
                                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{getPercentage(stats.flagged)}%</div>
                            </div>
                        </div>
                    </div>
                    <div className="card" onClick={() => toggleFilter('overdue')} style={{ ...getCardStyle('overdue'), borderLeft: '5px solid var(--status-overdue)', padding: '0.8rem 1.2rem' }}>
                        <div className="flex justify-between items-center">
                            <span style={{ fontWeight: '600', opacity: 0.8, fontSize: '0.9rem' }}>Overdue</span>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--status-overdue)', lineHeight: '1' }}>{stats.overdue}</div>
                                <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{getPercentage(stats.overdue)}%</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="case-list flex flex-col gap-2">
                    {filteredCases.map(c => {
                        if (c.type === 'Background Check') return <BCCaseCard key={c.id} caseData={c} readOnly={true} />;
                        if (c.type === 'Brand Protection') return <BPCaseCard key={c.id} caseData={c} readOnly={true} />;
                        if (c.type === 'Due Diligence') return <DDCaseCard key={c.id} caseData={c} readOnly={true} />;
                        return null;
                    })}
                    {filteredCases.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '4rem', opacity: 0.5 }}>
                            No cases found in your folder.
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ClientDashboard;
