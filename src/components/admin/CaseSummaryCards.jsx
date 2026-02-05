import React from 'react';
import { useCMS } from '../../context/CMSContext';

const CaseSummaryCards = () => {
    const { cases } = useCMS();

    const isOverdue = (c) => {
        const created = new Date(c.createdAt);
        const timelineDays = parseInt(c.timeline || 30);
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

    const getBCStats = () => {
        const bcCases = cases.filter(c => c.type === 'Background Check');
        const total = bcCases.length || 0;

        const counts = {
            completed: bcCases.filter(c => c.progress === 100).length,
            overdue: bcCases.filter(c => c.progress < 100 && isOverdue(c)).length,
            pending: bcCases.filter(c => c.progress < 100 && !isOverdue(c)).length,
            flagged: bcCases.filter(c => c.isFlagged).length,
            total
        };

        return counts;
    };

    const getBPStats = () => {
        const bpCases = cases.filter(c => c.type === 'Brand Protection');
        const total = bpCases.length || 0;

        const getBPStatus = (c) => {
            if (c.progress === 100) return 'complete';
            if (c.progress >= 50) return 'prosecution';
            if (c.progress >= 25) return 'enforcement';
            return 'intel';
        };

        const counts = {
            intel: bpCases.filter(c => getBPStatus(c) === 'intel').length,
            enforcement: bpCases.filter(c => getBPStatus(c) === 'enforcement').length,
            prosecution: bpCases.filter(c => getBPStatus(c) === 'prosecution').length,
            complete: bpCases.filter(c => getBPStatus(c) === 'complete').length,
            total
        };

        return counts;
    };

    const getDDStats = () => {
        const ddCases = cases.filter(c => c.type === 'Due Diligence');
        const total = ddCases.length || 0;

        const counts = {
            completed: ddCases.filter(c => c.progress === 100).length,
            ongoing: ddCases.filter(c => c.progress < 100).length,
            overdue: ddCases.filter(c => c.progress < 100 && isOverdue(c)).length,
            total
        };
        return counts;
    };

    const bc = getBCStats();
    const bp = getBPStats();
    const dd = getDDStats();

    const StatCard = ({ label, count, total, color }) => {
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
            <div style={{
                padding: '0.8rem 1rem',
                background: 'white',
                borderRadius: '8px',
                borderLeft: `4px solid ${color}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                minHeight: '60px'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.85rem', color: '#666', fontWeight: '500', marginBottom: '0.2rem' }}>{label}</span>
                    <strong style={{ fontSize: '1.2rem', color: '#333' }}>{count}</strong>
                </div>

                <div style={{
                    position: 'relative',
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    background: `conic-gradient(${color} ${percentage}%, #f0f0f0 ${percentage}%)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div style={{
                        width: '33px',
                        height: '33px',
                        borderRadius: '50%',
                        background: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.7rem',
                        fontWeight: 'bold',
                        color: '#444'
                    }}>
                        {percentage}%
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <h3 style={{ marginBottom: '0.5rem' }}>Overview</h3>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', alignItems: 'start' }}>
                {/* Background Checks Section */}
                <div>
                    <h4 style={{ color: 'var(--pml-blue)', marginBottom: '1rem', borderBottom: '2px solid var(--pml-blue)', paddingBottom: '0.5rem', fontSize: '1rem' }}>
                        Background Checks
                    </h4>
                    <div className="flex flex-col gap-2">
                        <StatCard label="Completed" count={bc.completed} total={bc.total} color="var(--status-completed)" />
                        <StatCard label="Pending" count={bc.pending} total={bc.total} color="var(--pml-blue)" />
                        <StatCard label="Overdue" count={bc.overdue} total={bc.total} color="var(--status-overdue)" />
                        <StatCard label="Flagged" count={bc.flagged} total={bc.total} color="var(--status-flagged)" />
                    </div>
                </div>

                {/* Brand Protection Section */}
                <div>
                    <h4 style={{ color: 'var(--pml-orange)', marginBottom: '1rem', borderBottom: '2px solid var(--pml-orange)', paddingBottom: '0.5rem', fontSize: '1rem' }}>
                        Brand Protection
                    </h4>
                    <div className="flex flex-col gap-2">
                        <StatCard label="Intel Phase" count={bp.intel} total={bp.total} color="#3498db" />
                        <StatCard label="Enforcement" count={bp.enforcement} total={bp.total} color="var(--pml-orange)" />
                        <StatCard label="Prosecution" count={bp.prosecution} total={bp.total} color="#f1c40f" />
                        <StatCard label="Complete" count={bp.complete} total={bp.total} color="var(--status-completed)" />
                    </div>
                </div>

                {/* Due Diligence Section */}
                <div>
                    <h4 style={{ color: '#8e44ad', marginBottom: '1rem', borderBottom: '2px solid #8e44ad', paddingBottom: '0.5rem', fontSize: '1rem' }}>
                        Due Diligence
                    </h4>
                    <div className="flex flex-col gap-2">
                        <StatCard label="Ongoing" count={dd.ongoing} total={dd.total} color="#8e44ad" />
                        <StatCard label="Completed" count={dd.completed} total={dd.total} color="var(--status-completed)" />
                        <StatCard label="Overdue" count={dd.overdue} total={dd.total} color="var(--status-overdue)" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CaseSummaryCards;
