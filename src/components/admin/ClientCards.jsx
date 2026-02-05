import React from 'react';
import { useCMS } from '../../context/CMSContext';

const ClientCards = () => {
    const { cases } = useCMS();
    const [clients, setClients] = React.useState([]);

    React.useEffect(() => {
        const fetchClients = async () => {
            const token = localStorage.getItem('token');
            try {
                const res = await fetch('/api/auth/clients', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setClients(data);
                }
            } catch (err) {
                console.error('Failed to fetch clients:', err);
            }
        };
        fetchClients();
    }, []);

    const getClientCaseCount = (client) => {
        return cases.filter(c => c.clientName === client).length;
    };

    return (
        <div className="flex flex-wrap" style={{ gap: '1rem' }}>
            {clients.map(client => (
                <div
                    key={client}
                    className="card no-hover"
                    style={{
                        cursor: 'default',
                        textAlign: 'center',
                        position: 'relative',
                        padding: '0.6rem 1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        minHeight: '40px',
                        width: 'fit-content',
                        minWidth: '100px'
                    }}
                >
                    <h4 style={{ color: 'var(--pml-blue)', margin: '0', fontSize: '0.9rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: '2px' }}>
                        {client}
                        <span style={{
                            fontSize: '0.65rem',
                            color: 'var(--pml-blue)',
                            fontWeight: 'bold',
                            transform: 'translateY(-4px)'
                        }}>
                            {getClientCaseCount(client)}
                        </span>
                    </h4>
                </div>
            ))}
            {clients.length === 0 && (
                <div style={{ opacity: 0.5, fontStyle: 'italic', gridColumn: '1 / -1', textAlign: 'center', padding: '1rem' }}>
                    No clients recorded yet.
                </div>
            )}
        </div>
    );
};

export default ClientCards;
