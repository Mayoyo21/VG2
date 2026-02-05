import React, { useState, useEffect } from 'react';

const ClientAddressCard = ({ clientName, existingDetail, onSave, isSaving }) => {
    const [tempAddress, setTempAddress] = useState(existingDetail?.client_address || '');

    useEffect(() => {
        if (existingDetail) setTempAddress(existingDetail.client_address);
    }, [existingDetail]);

    return (
        <div className="glass" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="flex justify-between items-center">
                <strong style={{ fontSize: '1.1rem', color: 'var(--pml-blue)' }}>{clientName}</strong>
                <button
                    onClick={() => onSave(clientName, tempAddress)}
                    disabled={isSaving || tempAddress === (existingDetail?.client_address || '')}
                    className="btn-primary"
                    style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', opacity: (isSaving || tempAddress === (existingDetail?.client_address || '')) ? 0.5 : 1 }}
                >
                    {isSaving ? 'Saving...' : 'Save Address'}
                </button>
            </div>
            <div className="form-group flex flex-col">
                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Official Contact Address</label>
                <textarea
                    value={tempAddress}
                    onChange={(e) => setTempAddress(e.target.value)}
                    rows={6}
                    placeholder={`Example:\nCigna Healthcare\nMs Abna Kir, Talent Acquisition Business Partner\n12th Floor, One Africa Place\nWestlands, Waiyaki Way\nPO Box 331-00600\nNairobi, Kenya`}
                    style={{
                        width: '100%',
                        fontFamily: 'inherit',
                        fontSize: '0.9rem',
                        padding: '1rem',
                        lineHeight: '1.4',
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        resize: 'vertical',
                        background: '#fff'
                    }}
                />
            </div>
        </div>
    );
};

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'client',
        client_name: ''
    });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [recentPasswords, setRecentPasswords] = useState({}); // { username: password }
    const [editingUserId, setEditingUserId] = useState(null);
    const [editFormData, setEditFormData] = useState({ username: '', role: 'client', client_name: '' });
    const [clientDetails, setClientDetails] = useState([]); // Array of { client_name, client_address }
    const [savingClient, setSavingClient] = useState(null);

    const fetchUsers = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/auth/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (err) {
            console.error('Failed to fetch users:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchClientDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/auth/clients/details', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setClientDetails(data);
            }
        } catch (err) {
            console.error('Failed to fetch client details:', err);
        }
    };

    useEffect(() => {
        fetchUsers();
        fetchClientDetails();
    }, []);

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
        const token = localStorage.getItem('token');

        try {
            const sanitizedData = { ...formData, username: formData.username.toLowerCase() };
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(sanitizedData)
            });

            if (res.ok) {
                setMessage({ text: 'User created successfully', type: 'success' });
                setRecentPasswords(prev => ({ ...prev, [sanitizedData.username]: formData.password }));
                setFormData({ username: '', password: '', role: 'client', client_name: '' });
                fetchUsers();
            } else {
                const data = await res.json();
                setMessage({ text: data.error || 'Failed to create user', type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Network error', type: 'error' });
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Are you sure you want to deactivate this user? They will be unable to log in.')) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`/api/auth/users/${id}/deactivate`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                fetchUsers();
            }
        } catch (err) {
            console.error('Failed to deactivate user:', err);
        }
    };

    const handleEditUser = (user) => {
        setEditingUserId(user.id);
        setEditFormData({
            username: user.username,
            role: user.role,
            client_name: user.client_name || ''
        });
    };

    const handleUpdateUser = async (id) => {
        if (!window.confirm('Are you sure you want to save these changes to the user?')) return;
        const token = localStorage.getItem('token');
        try {
            const sanitizedData = { ...editFormData, username: editFormData.username.toLowerCase() };
            const res = await fetch(`/api/auth/users/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(sanitizedData)
            });
            if (res.ok) {
                setEditingUserId(null);
                fetchUsers();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to update user');
            }
        } catch (err) {
            console.error('Failed to update user:', err);
        }
    };

    const handleSaveClientAddress = async (clientName, address) => {
        setSavingClient(clientName);
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('/api/auth/clients/details', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ client_name: clientName, client_address: address })
            });

            if (res.ok) {
                fetchClientDetails();
                alert(`Address for ${clientName} updated successfully.`);
            } else {
                const text = await res.text();
                let errorMessage = 'Failed to update client address.';
                try {
                    const data = JSON.parse(text);
                    errorMessage = data.error || errorMessage;
                } catch (e) {
                    errorMessage = `Error ${res.status}: ${text.substring(0, 100)}`;
                }
                alert(errorMessage);
            }
        } catch (err) {
            console.error(err);
            alert(`Network error or crash: ${err.message}`);
        } finally {
            setSavingClient(null);
        }
    };

    const uniqueClientNames = [...new Set(users.filter(u => u.role === 'client' && u.client_name).map(u => u.client_name))];

    return (
        <div className="user-management">
            <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                {/* Create User Form */}
                <div className="card">
                    <h3>Create New Account</h3>
                    <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                        <div className="form-group flex flex-col">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                                placeholder="client@company.com"
                            />
                        </div>
                        <div className="form-group flex flex-col">
                            <label>Password</label>
                            <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="form-group flex flex-col">
                            <label>Role</label>
                            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                                <option value="client">Client</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        {formData.role === 'client' && (
                            <div className="form-group flex flex-col">
                                <label>Client Name</label>
                                <input
                                    type="text"
                                    value={formData.client_name}
                                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                    required
                                    placeholder="e.g. Cigna Healthcare"
                                />
                            </div>
                        )}
                        {message.text && (
                            <div style={{
                                padding: '0.8rem',
                                borderRadius: '4px',
                                backgroundColor: message.type === 'success' ? '#C6F6D5' : '#FED7D7',
                                color: message.type === 'success' ? '#22543D' : '#822727',
                                fontSize: '0.85rem'
                            }}>
                                {message.text}
                            </div>
                        )}
                        <button
                            type="submit"
                            className="btn-primary"
                            style={{
                                marginTop: '1rem',
                                padding: '1rem',
                                background: 'linear-gradient(135deg, var(--pml-blue) 0%, #064563 100%)',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 'bold',
                                letterSpacing: '0.5px',
                                boxShadow: '0 4px 15px rgba(8, 93, 132, 0.2)',
                                transition: 'all 0.3s ease',
                                cursor: 'pointer'
                            }}
                        >
                            Create Account
                        </button>
                    </form>
                </div>

                {/* Users List */}
                <div className="card">
                    <h3>Existing Accounts</h3>
                    {loading ? (
                        <p>Loading users...</p>
                    ) : (
                        <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead style={{ background: '#f8f9fa' }}>
                                    <tr>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Account Name</th>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Password</th>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Role</th>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Client Name</th>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Status</th>
                                        <th style={{ padding: '0.8rem', borderBottom: '2px solid #eee' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(u => (
                                        <tr key={u.id}>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                                                {editingUserId === u.id ? (
                                                    <input
                                                        type="email"
                                                        value={editFormData.username}
                                                        onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                                                        style={{ width: '100%', padding: '0.3rem' }}
                                                    />
                                                ) : u.username}
                                            </td>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                                                {recentPasswords[u.username] ? (
                                                    <span style={{ backgroundColor: '#FFFBEB', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>
                                                        {recentPasswords[u.username]}
                                                    </span>
                                                ) : (
                                                    <span style={{ opacity: 0.3 }}>••••••••</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                                                {editingUserId === u.id ? (
                                                    <select
                                                        value={editFormData.role}
                                                        onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                                                        style={{ padding: '0.3rem' }}
                                                    >
                                                        <option value="client">Client</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                ) : (
                                                    <span style={{
                                                        padding: '0.2rem 0.5rem',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        backgroundColor: u.role === 'admin' ? '#EBF8FF' : '#F0FFF4',
                                                        color: u.role === 'admin' ? '#2B6CB0' : '#2F855A',
                                                        textTransform: 'uppercase',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {u.role}
                                                    </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                                                {editingUserId === u.id && editFormData.role === 'client' ? (
                                                    <input
                                                        type="text"
                                                        value={editFormData.client_name}
                                                        onChange={(e) => setEditFormData({ ...editFormData, client_name: e.target.value })}
                                                        style={{ width: '100%', padding: '0.3rem' }}
                                                    />
                                                ) : (u.client_name || '-')}
                                            </td>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                                                <span style={{
                                                    color: u.is_active ? '#2F855A' : '#C53030',
                                                    fontWeight: '600',
                                                    fontSize: '0.8rem'
                                                }}>
                                                    {u.is_active ? '● Active' : '● Deactivated'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.8rem', borderBottom: '1px solid #eee' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    {editingUserId === u.id ? (
                                                        <>
                                                            <button
                                                                onClick={() => handleUpdateUser(u.id)}
                                                                style={{ padding: '0.3rem 0.6rem', backgroundColor: '#48BB78', color: 'white', borderRadius: '4px' }}
                                                            >
                                                                Save
                                                            </button>
                                                            <button
                                                                onClick={() => setEditingUserId(null)}
                                                                style={{ padding: '0.3rem 0.6rem', backgroundColor: '#CBD5E0', borderRadius: '4px' }}
                                                            >
                                                                Cancel
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => handleEditUser(u)}
                                                                style={{ padding: '0.3rem 0.6rem', backgroundColor: '#E2E8F0', borderRadius: '4px' }}
                                                            >
                                                                Edit
                                                            </button>
                                                            {u.is_active !== 0 && (
                                                                <button
                                                                    onClick={() => handleDeleteUser(u.id)}
                                                                    style={{
                                                                        padding: '0.3rem 0.6rem',
                                                                        backgroundColor: '#FFF5F5',
                                                                        color: '#C53030',
                                                                        border: '1px solid #FEB2B2',
                                                                        borderRadius: '4px',
                                                                        fontSize: '0.75rem',
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    Deactivate
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Client Address Contacts Section */}
            <div className="card" style={{ marginTop: '2rem' }}>
                <div style={{ borderBottom: '2px solid var(--pml-blue)', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
                    <h3 style={{ color: 'var(--pml-blue)', margin: 0 }}>Client Address Contacts</h3>
                    <p style={{ fontSize: '0.8rem', opacity: 0.6, marginTop: '0.3rem' }}>Configure company addresses for automated report generation headers.</p>
                </div>

                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem' }}>
                    {uniqueClientNames.map(clientName => (
                        <ClientAddressCard
                            key={clientName}
                            clientName={clientName}
                            existingDetail={clientDetails.find(d => d.client_name === clientName)}
                            onSave={handleSaveClientAddress}
                            isSaving={savingClient === clientName}
                        />
                    ))}

                    {uniqueClientNames.length === 0 && (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', opacity: 0.5, border: '2px dashed #ddd', borderRadius: '12px' }}>
                            No client accounts found. Create a client account above to manage their address.
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                .form-group label { font-weight: 600; margin-bottom: 0.3rem; font-size: 0.85rem; }
                .form-group input, .form-group select { padding: 0.6rem; border: 1px solid #ddd; border-radius: 4px; }
            `}</style>
        </div>
    );
};

export default UserManagement;
