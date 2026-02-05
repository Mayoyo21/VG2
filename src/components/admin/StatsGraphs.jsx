import React from 'react';
import { useCMS } from '../../context/CMSContext';

const StatsGraphs = () => {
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

    const getModuleStats = (type) => {
        const moduleCases = cases.filter(c => c.type === type);
        const total = moduleCases.length || 0;
        const completed = moduleCases.filter(c => c.progress === 100).length;
        const overdue = moduleCases.filter(c => c.progress < 100 && isOverdue(c)).length;
        const pending = moduleCases.filter(c => c.progress < 100 && !isOverdue(c)).length;

        return {
            total,
            completed: total ? (completed / total) * 100 : 0,
            overdue: total ? (overdue / total) * 100 : 0,
            pending: total ? (pending / total) * 100 : 0
        };
    };

    const bc = getModuleStats('Background Check');
    const bp = getModuleStats('Brand Protection');

    const dd = getModuleStats('Due Diligence');

    const BarChart = ({ title, stats, color }) => (
        <div style={{ marginBottom: '2rem' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 'bold' }}>{title}</span>
                <span style={{ fontSize: '0.8rem', opacity: 0.6 }}>{Math.round(stats.completed)}% Complete</span>
            </div>
            <div style={{ height: '20px', background: '#eee', borderRadius: '10px', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: `${stats.completed}%`, background: 'var(--status-completed)', height: '100%', transition: 'width 1s ease' }} title="Completed" />
                <div style={{ width: `${stats.pending}%`, background: color, height: '100%', transition: 'width 1s ease' }} title="Pending" />
                <div style={{ width: `${stats.overdue}%`, background: 'var(--status-overdue)', height: '100%', transition: 'width 1s ease' }} title="Overdue" />
            </div>
            <div className="flex gap-2" style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
                <div className="flex items-center gap-1"><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--status-completed)' }}></div> Complete</div>
                <div className="flex items-center gap-1"><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }}></div> Pending</div>
                <div className="flex items-center gap-1"><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--status-overdue)' }}></div> Overdue</div>
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-2">
            <h3 style={{ marginBottom: '1rem' }}>Visual Insights</h3>
            <div className="card" style={{ padding: '2rem' }}>
                <BarChart title="Background Checks Delivery" stats={bc} color="var(--pml-blue)" />
                <BarChart title="Brand Protection Delivery" stats={bp} color="var(--pml-orange)" />
                <BarChart title="Due Diligence Delivery" stats={dd} color="#8e44ad" />

                <div className="flex justify-around items-center" style={{ marginTop: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', margin: '0 auto 1rem',
                            background: `conic-gradient(var(--pml-blue) 0% ${bc.completed}%, #eee ${bc.completed}% 100%)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {Math.round(bc.completed)}%
                            </div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>BC Efficiency</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', margin: '0 auto 1rem',
                            background: `conic-gradient(var(--pml-orange) 0% ${bp.completed}%, #eee ${bp.completed}% 100%)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {Math.round(bp.completed)}%
                            </div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>BP Efficiency</span>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{
                            width: '100px', height: '100px', borderRadius: '50%', margin: '0 auto 1rem',
                            background: `conic-gradient(#8e44ad 0% ${dd.completed}%, #eee ${dd.completed}% 100%)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                {Math.round(dd.completed)}%
                            </div>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>DD Efficiency</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatsGraphs;
