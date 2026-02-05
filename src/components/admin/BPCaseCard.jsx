import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import BPCaseDetails from './BPCaseDetails';
import { calculateDueDate, getTimelineStats, formatDueDate } from '../../utils/timeline';

const BPCaseCard = ({ caseData, readOnly = false }) => {
    const { deleteCase, updateCase } = useCMS();
    const [showDetails, setShowDetails] = useState(false);
    const [localData, setLocalData] = useState(caseData);
    const [timeStats, setTimeStats] = useState({ label: '', percent: 0, isOverdue: false });

    useEffect(() => {
        if (!showDetails) {
            setLocalData(caseData);
        }
    }, [caseData, showDetails]);

    useEffect(() => {
        const updateStats = () => {
            const dueDate = calculateDueDate(caseData.createdAt, caseData.timeline || 14);
            const stats = getTimelineStats(caseData.createdAt, dueDate);
            setTimeStats(stats);
        };

        const timer = setInterval(updateStats, 60000);
        updateStats();
        return () => clearInterval(timer);
    }, [caseData.createdAt, caseData.timeline]);

    const hasChanges = JSON.stringify(localData) !== JSON.stringify(caseData);

    const handleSave = async () => {
        if (window.confirm('Do you want to make these changes live?')) {
            const success = await updateCase(caseData.id, localData);
            if (success) {
                alert('Changes saved successfully.');
            } else {
                alert('Failed to save changes. Please try again.');
            }
        }
    };

    const handleDiscard = () => {
        if (window.confirm('Discard all unsaved changes and revert to original?')) {
            setLocalData(caseData);
            alert('Changes discarded.');
        }
    };

    const handleToggleDetails = () => {
        if (showDetails) {
            if (hasChanges) return;
            setShowDetails(false);
        } else {
            setShowDetails(true);
        }
    };

    const progress = localData.progress || 0;
    const entryDate = new Date(caseData.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

    const getVibeColor = () => {
        if (caseData.isFlagged) return '#FF0000';
        if (progress === 100) return '#A9D08E';
        return 'var(--pml-orange)';
    };

    const vibeColor = getVibeColor();

    return (
        <div className="card animate-fade-in" style={{
            padding: '1rem',
            borderLeft: `5px solid ${vibeColor}`,
            outline: caseData.isFlagged ? `2px solid ${vibeColor}` : 'none'
        }}>
            <div className="flex justify-between items-center">
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flex: 1 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: '100px' }}>
                        <div style={{ fontWeight: 'bold', color: 'var(--pml-orange)' }}>{caseData.refNumber}</div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>{entryDate}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: '200px' }}>
                        <div style={{ fontWeight: '600' }}>{caseData.targetName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--pml-blue)', fontWeight: 'bold' }}>{caseData.country}</div>
                    </div>
                    <div style={{ opacity: 0.7, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {caseData.clientName}
                        {caseData.supportingMaterial && (
                            <a href={caseData.supportingMaterial} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: 'var(--pml-orange)', textDecoration: 'underline', fontWeight: '600' }}>
                                Supporting Material
                            </a>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.2rem', minWidth: '150px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', fontWeight: 'bold', color: 'black' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={timeStats.isOverdue ? '#FFBF00' : '#A9D08E'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            <span>
                                {timeStats.isOverdue
                                    ? `Overdue: ${timeStats.overdueDays} day${timeStats.overdueDays !== 1 ? 's' : ''}`
                                    : `Due Date: ${formatDueDate(timeStats.dueDate)}`
                                }
                            </span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: '#eee', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{
                                width: `${timeStats.percent}%`,
                                height: '100%',
                                background: timeStats.isOverdue ? '#FFBF00' : '#A9D08E',
                                transition: 'width 0.3s ease'
                            }} />
                        </div>
                    </div>

                    <div style={{
                        padding: '0.4rem 0.8rem',
                        background: 'var(--pml-light-blue)',
                        color: 'var(--pml-blue)',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        minWidth: '60px',
                        textAlign: 'center'
                    }}>
                        {progress}%
                    </div>

                    {showDetails ? (
                        <div className="flex gap-1">
                            <button
                                className="glass"
                                onClick={handleToggleDetails}
                                disabled={hasChanges}
                                style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', opacity: hasChanges ? 0.5 : 1, cursor: hasChanges ? 'not-allowed' : 'pointer' }}
                            >
                                Hide Details
                            </button>
                            {!readOnly && hasChanges && (
                                <div className="flex gap-1">
                                    <button
                                        className="btn-primary"
                                        onClick={handleSave}
                                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                                    >
                                        Save Changes
                                    </button>
                                    <button
                                        className="glass"
                                        onClick={handleDiscard}
                                        style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', color: '#ff4d4d', borderColor: '#ff4d4d' }}
                                    >
                                        Discard Changes
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button className="glass" onClick={() => setShowDetails(true)} style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>
                            View Details
                        </button>
                    )}

                    {!readOnly && !showDetails && (
                        <button onClick={() => window.confirm('Move to recycle bin?') && deleteCase(caseData.id)} style={{ background: 'none', color: '#ff4d4d', padding: '0.4rem' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    )}
                </div>
            </div>
            {showDetails && (
                <div style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>
                    <BPCaseDetails
                        caseData={localData}
                        readOnly={readOnly}
                        onLocalUpdate={(updatedData) => setLocalData(updatedData)}
                    />
                </div>
            )}
        </div>
    );
};

export default BPCaseCard;
