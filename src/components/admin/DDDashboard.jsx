import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import DDCaseCard from './DDCaseCard';

const DDDashboard = () => {
    const { cases } = useCMS();
    const [search, setSearch] = useState('');
    const [activeClient, setActiveClient] = useState(null);
    const [activeStage, setActiveStage] = useState(null);

    const ddCases = cases.filter(c => c.type === 'Due Diligence');


    const clients = [...new Set(ddCases.map(c => c.clientName))];
    const stages = ['Initiation', 'Gathering', 'Analysis', 'Review'];

    const counts = {
        Ongoing: ddCases.filter(c => c.progress < 100).length,
        Completed: ddCases.filter(c => c.progress === 100).length
    };

    const StatusCard = ({ label, count, filterKey, color }) => (
        <div
            className="card animate-fade-in"
            onClick={() => setActiveStage(activeStage === filterKey ? null : filterKey)}
            style={{
                cursor: 'pointer',
                borderLeft: `5px solid ${color}`,
                background: activeStage === filterKey ? '#fcfcfc' : 'white',
                boxShadow: activeStage === filterKey ? `0 0 0 2px ${color}` : 'none',
                transform: activeStage === filterKey ? 'scale(1.02)' : 'none'
            }}
        >
            <div className="flex justify-between items-center">
                <span style={{ fontWeight: '600', opacity: 0.8 }}>{label}</span>
                <strong style={{ fontSize: '1.2rem', color: color }}>{count}</strong>
            </div>
        </div>
    );

    const filteredCases = ddCases.filter(c => {
        const matchesSearch = (c.refNumber || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.targetName || c.subjectName || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.clientName || '').toLowerCase().includes(search.toLowerCase());

        const matchesClient = activeClient ? c.clientName === activeClient : true;
        const matchesStage = activeStage ? (
            activeStage === 'Completed' ? c.progress === 100 : c.progress < 100
        ) : true;

        return matchesSearch && matchesClient && matchesStage;
    });

    return (
        <div className="dd-dashboard" style={{ width: '100%' }}>
            {/* DD Stage Cards */}
            <div className="grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                <StatusCard label="Ongoing" count={counts.Ongoing} filterKey="Ongoing" color="var(--pml-orange)" />
                <StatusCard label="Completed" count={counts.Completed} filterKey="Completed" color="var(--status-completed)" />
            </div>

            {/* Search & Filter Row */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                    <input
                        type="text"
                        placeholder="Search by Ref, Subject, or Client..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-1">
                    <button
                        className={!activeClient ? 'btn-primary' : 'glass'}
                        style={{ padding: '0.6rem 1.2rem' }}
                        onClick={() => setActiveClient(null)}
                    >
                        All Clients
                    </button>
                    {clients.map(client => (
                        <button
                            key={client}
                            className={activeClient === client ? 'btn-primary' : 'glass'}
                            style={{ padding: '0.6rem 1.2rem' }}
                            onClick={() => setActiveClient(client)}
                        >
                            {client}
                        </button>
                    ))}
                </div>
            </div>

            {/* Case List */}
            <div className="flex flex-col gap-2">
                {filteredCases.map(c => (
                    <DDCaseCard key={c.id} caseData={c} />
                ))}
                {filteredCases.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '5rem', opacity: 0.5, border: '2px dashed #ddd', borderRadius: '12px' }}>
                        No cases found matching your criteria.
                    </div>
                )}
            </div>
        </div>
    );
};

export default DDDashboard;
