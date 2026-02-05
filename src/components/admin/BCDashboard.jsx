import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import BCCaseCard from './BCCaseCard';
import ClientClusterGrid from './ClientClusterGrid';

const BCDashboard = () => {
    const { cases } = useCMS();
    const [viewMode, setViewMode] = useState('clients'); // 'clients' | 'cases'
    const [search, setSearch] = useState('');
    const [activeClient, setActiveClient] = useState(null);
    const [activeStatus, setActiveStatus] = useState(null);

    // Initial load: if viewMode is clients users see grid, else detailed list

    const bcCases = cases.filter(c => c.type === 'Background Check');

    // Helper to check if a case is overdue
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
        return (
            c.education?.outcome === 'Fake Certificate' ||
            c.identity?.outcome === 'Inconsistent Details'
        );
    };

    const filteredCases = bcCases.filter(c => {
        const matchesSearch = (c.refNumber || '').toLowerCase().includes(search.toLowerCase()) ||
            ((c.firstName || '') + ' ' + (c.familyName || '')).toLowerCase().includes(search.toLowerCase()) ||
            (c.clientName || '').toLowerCase().includes(search.toLowerCase());

        const matchesClient = activeClient ? c.clientName === activeClient : true;

        let matchesStatus = true;
        const currentStatus = getStatus(c);
        if (activeStatus === 'pending') matchesStatus = currentStatus === 'pending';
        else if (activeStatus === 'completed') matchesStatus = currentStatus === 'completed';
        else if (activeStatus === 'flagged') matchesStatus = isEffectivelyFlagged(c);
        else if (activeStatus === 'overdue') matchesStatus = currentStatus === 'overdue';

        return matchesSearch && matchesClient && matchesStatus;
    });

    const clients = [...new Set(bcCases.map(c => c.clientName))];

    const counts = {
        pending: bcCases.filter(c => getStatus(c) === 'pending').length,
        completed: bcCases.filter(c => getStatus(c) === 'completed').length,
        flagged: bcCases.filter(c => isEffectivelyFlagged(c)).length,
        overdue: bcCases.filter(c => getStatus(c) === 'overdue').length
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
        <div className="bc-dashboard" style={{ width: '100%' }}>
            {viewMode === 'clients' ? (
                <div className="animate-fade-in">
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ color: '#2c3e50', borderBottom: '2px solid var(--pml-blue)', display: 'inline-block', paddingBottom: '0.5rem' }}>
                            Select a Client
                        </h3>
                    </div>
                    <ClientClusterGrid
                        cases={bcCases}
                        onClientClick={(client) => {
                            setActiveClient(client);
                            setViewMode('cases');
                        }}
                        color="var(--pml-blue)"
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
                        <h2 style={{ margin: 0, color: 'var(--pml-blue)' }}>{activeClient} Cases</h2>
                    </div>

                    {/* BC Status Cards */}
                    <div className="grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
                        <StatusCard label="Pending" count={counts.pending} statusKey="pending" color="var(--pml-blue)" />
                        <StatusCard label="Completed" count={counts.completed} statusKey="completed" color="var(--status-completed)" />
                        <StatusCard label="Flagged" count={counts.flagged} statusKey="flagged" color="var(--status-flagged)" />
                        <StatusCard label="Overdue" count={counts.overdue} statusKey="overdue" color="var(--status-overdue)" />
                    </div>

                    {/* Search & Filter Row */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <input
                                type="text"
                                placeholder="Search by Ref, Name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Case List */}
                    <div className="flex flex-col gap-2">
                        {filteredCases.map(c => (
                            <BCCaseCard key={c.id} caseData={c} />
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

export default BCDashboard;
