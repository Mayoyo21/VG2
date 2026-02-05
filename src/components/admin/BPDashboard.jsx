import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import BPCaseCard from './BPCaseCard';
import ClientClusterGrid from './ClientClusterGrid';

const BPDashboard = () => {
    const { cases } = useCMS();
    const [viewMode, setViewMode] = useState('clients'); // 'clients' | 'cases'
    const [search, setSearch] = useState('');
    const [activeClient, setActiveClient] = useState(null);
    const [activeStatus, setActiveStatus] = useState(null); // null | 'intel' | 'enforcement' | 'prosecution' | 'complete'

    const bpCases = cases.filter(c => c.type === 'Brand Protection');

    const getBPStatus = (c) => {
        if (c.progress === 100) return 'complete';
        if (c.progress >= 50) return 'prosecution';
        if (c.progress >= 25) return 'enforcement';
        return 'intel';
    };

    const filteredCases = bpCases.filter(c => {
        const matchesSearch = (c.refNumber || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.targetName || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.clientName || '').toLowerCase().includes(search.toLowerCase());

        const matchesClient = activeClient ? c.clientName === activeClient : true;

        const currentStatus = getBPStatus(c);
        const matchesStatus = activeStatus ? currentStatus === activeStatus : true;

        return matchesSearch && matchesClient && matchesStatus;
    });

    const clients = [...new Set(bpCases.map(c => c.clientName))];

    const counts = {
        intel: bpCases.filter(c => getBPStatus(c) === 'intel').length,
        enforcement: bpCases.filter(c => getBPStatus(c) === 'enforcement').length,
        prosecution: bpCases.filter(c => getBPStatus(c) === 'prosecution').length,
        complete: bpCases.filter(c => getBPStatus(c) === 'complete').length
    };

    const StatusCard = ({ label, count, statusKey, color }) => (
        <div
            className="card animate-fade-in"
            onClick={() => setActiveStatus(activeStatus === statusKey ? null : statusKey)}
            style={{
                cursor: 'pointer',
                borderLeft: `5px solid ${color}`,
                background: activeStatus === statusKey ? '#fcfcfc' : 'white',
                boxShadow: activeStatus === statusKey ? `0 0 0 2px ${color}` : 'none',
                transform: activeStatus === statusKey ? 'scale(1.02)' : 'none'
            }}
        >
            <div className="flex justify-between items-center">
                <span style={{ fontWeight: '600', opacity: 0.8 }}>{label}</span>
                <strong style={{ fontSize: '1.2rem', color: color }}>{count}</strong>
            </div>
        </div>
    );

    return (
        <div className="bp-dashboard" style={{ width: '100%' }}>
            {viewMode === 'clients' ? (
                <div className="animate-fade-in">
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ color: '#2c3e50', borderBottom: '2px solid var(--pml-orange)', display: 'inline-block', paddingBottom: '0.5rem' }}>
                            Select a Client
                        </h3>
                    </div>
                    <ClientClusterGrid
                        cases={bpCases}
                        onClientClick={(client) => {
                            setActiveClient(client);
                            setViewMode('cases');
                        }}
                        color="var(--pml-orange)"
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
                        <h2 style={{ margin: 0, color: 'var(--pml-orange)' }}>{activeClient} Cases</h2>
                    </div>

                    {/* BP Status Cards */}
                    <div className="grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                        <StatusCard label="Intel Phase" count={counts.intel} statusKey="intel" color="var(--pml-blue)" />
                        <StatusCard label="Enforcement" count={counts.enforcement} statusKey="enforcement" color="var(--pml-orange)" />
                        <StatusCard label="Prosecution" count={counts.prosecution} statusKey="prosecution" color="#FFBF00" />
                        <StatusCard label="Complete" count={counts.complete} statusKey="complete" color="#A9D08E" />
                    </div>

                    {/* Search & Filter Row */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <input
                                type="text"
                                placeholder="Search by Ref, Target..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {activeStatus && (
                        <div style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--pml-orange)', fontWeight: 'bold' }}>
                            Filtering by: {activeStatus.toUpperCase()} <span style={{ cursor: 'pointer', fontWeight: 'normal', textDecoration: 'underline', marginLeft: '1rem' }} onClick={() => setActiveStatus(null)}>Clear Filter</span>
                        </div>
                    )}

                    {/* Case List */}
                    <div className="flex flex-col gap-2">
                        {filteredCases.map(c => (
                            <BPCaseCard key={c.id} caseData={c} />
                        ))}
                        {filteredCases.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '5rem', opacity: 0.5, border: '2px dashed #ddd', borderRadius: '12px' }}>
                                No Brand Protection cases found matching your criteria.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BPDashboard;
