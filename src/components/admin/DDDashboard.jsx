import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import DDCaseCard from './DDCaseCard';
import ClientClusterGrid from './ClientClusterGrid';

const DDDashboard = () => {
    const { cases } = useCMS();
    const [viewMode, setViewMode] = useState('clients'); // 'clients' | 'cases'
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
            {viewMode === 'clients' ? (
                <div className="animate-fade-in">
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ color: '#2c3e50', borderBottom: '2px solid #8e44ad', display: 'inline-block', paddingBottom: '0.5rem' }}>
                            Select a Client
                        </h3>
                    </div>
                    <ClientClusterGrid
                        cases={ddCases}
                        onClientClick={(client) => {
                            setActiveClient(client);
                            setViewMode('cases');
                        }}
                        color="#8e44ad"
                    />
                </div>
            ) : (
                <div className="animate-fade-in">
                    <div style={{ marginBottom: '2rem' }}>
                        <button
                            onClick={() => {
                                setViewMode('clients');
                                setActiveClient(null);
                            }}
                            className="btn-secondary"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        >
                            <span>← Back to Clients</span>
                        </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <h2 style={{ margin: 0, color: '#8e44ad' }}>{activeClient} Cases</h2>
                    </div>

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
                                placeholder="Search by Ref, Subject..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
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
            )}
        </div>
    );
};

export default DDDashboard;
