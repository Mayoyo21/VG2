import React from 'react';

const ClientClusterGrid = ({ cases, onClientClick, color = 'var(--pml-blue)' }) => {
    // Group cases by client
    const clientStats = cases.reduce((acc, c) => {
        const name = c.clientName || 'Unknown Client';
        if (!acc[name]) {
            acc[name] = { count: 0, lastActive: c.createdAt };
        }
        acc[name].count++;
        if (new Date(c.createdAt) > new Date(acc[name].lastActive)) {
            acc[name].lastActive = c.createdAt;
        }
        return acc;
    }, {});

    const clients = Object.entries(clientStats).sort((a, b) => b[1].count - a[1].count);

    return (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {clients.map(([name, stats]) => (
                <div
                    key={name}
                    className="card animate-fade-in hover-scale"
                    onClick={() => onClientClick(name)}
                    style={{
                        cursor: 'pointer',
                        borderLeft: `6px solid ${color}`,
                        padding: '1rem 1.5rem',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '100px'
                    }}
                >
                    <div>
                        <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', color: '#2c3e50' }}>{name}</h3>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#7f8c8d' }}>
                            Last active: {new Date(stats.lastActive).toLocaleDateString()}
                        </p>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0.5rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: color, background: `${color}15`, padding: '0.3rem 0.8rem', borderRadius: '20px' }}>
                            View Cases
                        </span>
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ display: 'block', fontSize: '2rem', fontWeight: '700', lineHeight: 1, color: '#2c3e50' }}>
                                {stats.count}
                            </span>
                            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#95a5a6' }}>
                                {stats.count === 1 ? 'Case' : 'Cases'}
                            </span>
                        </div>
                    </div>
                </div>
            ))}
            {clients.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', opacity: 0.6, fontStyle: 'italic' }}>
                    No clients found in this category.
                </div>
            )}
        </div>
    );
};

export default ClientClusterGrid;
