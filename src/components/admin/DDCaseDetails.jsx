import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';

const SectionHeader = ({ title, progress, color = 'var(--pml-blue)' }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: '#f8f9fa', borderRadius: '8px', marginBottom: '1rem', borderLeft: `4px solid ${color}` }}>
        <h4 style={{ margin: 0, fontSize: '1rem' }}>{title}</h4>
        <span style={{ fontWeight: 'bold', color: color }}>{progress}%</span>
    </div>
);

const DDCaseDetails = ({ caseData, readOnly = false, onLocalUpdate }) => {
    const { addLog, logs, role, updateCase } = useCMS();
    const [activeLog, setActiveLog] = useState('');
    const [localComments, setLocalComments] = useState({});

    const calculateSectionProgress = (fields, totalFields) => {
        const completed = Object.values(fields).filter(v => v === true || v === 'Complete').length;
        return Math.round((completed / totalFields) * 100);
    };

    const handleUpdate = (section, field, value) => {
        if (readOnly) return;
        const updatedSection = { ...caseData[section], [field]: value };

        let sectionProgress = 0;
        if (section === 'objectives') {
            sectionProgress = calculateSectionProgress(updatedSection, 5);
        } else if (section === 'deliverables') {
            sectionProgress = calculateSectionProgress(updatedSection, 3);
        } else {
            // Logic for the investigative sections
            if (updatedSection.status === 'In Progress') sectionProgress = 50;
            if (updatedSection.status === 'Complete') sectionProgress = 100;
        }

        const newCaseData = { ...caseData, [section]: { ...updatedSection, progress: sectionProgress } };

        const sections = ['objectives', 'deliverables', 'entityInfo', 'financialHistory', 'legalLitigation', 'reputationAml'];
        const totalProgress = Math.round(sections.reduce((acc, s) => acc + (newCaseData[s]?.progress || 0), 0) / sections.length);

        if (onLocalUpdate) {
            onLocalUpdate({ ...newCaseData, progress: totalProgress });
        }
    };

    const handlePostDetails = async (section) => {
        const text = localComments[section];
        if (!text) return;
        if (window.confirm('Do you want to make these changes live?')) {
            const updatedSection = { ...caseData[section], comments: text };
            const newCaseData = { ...caseData, [section]: updatedSection };

            if (onLocalUpdate) onLocalUpdate(newCaseData);
            await updateCase(caseData.id, newCaseData);

            await addLog(caseData.id, `DD update in ${section}: ${text}`, role);
            setLocalComments({ ...localComments, [section]: '' });
        }
    };

    const caseLogs = logs.filter(l => l.caseId === caseData.id);

    const renderCheckItem = (section, field, label) => (
        <label className="flex items-center gap-2" style={{ width: '100%', padding: '0.4rem 0', cursor: readOnly ? 'default' : 'pointer' }}>
            <input
                type="checkbox"
                disabled={readOnly}
                checked={caseData[section]?.[field] || false}
                onChange={(e) => handleUpdate(section, field, e.target.checked)}
            />
            <span style={{ fontSize: '0.9rem', opacity: caseData[section]?.[field] ? 1 : 0.7 }}>{label}</span>
        </label>
    );

    const renderDDSection = (section, title, color, outcomes) => (
        <div className="check-section">
            <SectionHeader title={title} progress={caseData[section]?.progress || 0} color={color} />
            <div className="flex flex-col gap-1 items-start">
                <select style={{ width: '100%' }} disabled={readOnly} value={caseData[section]?.status || 'Pending'} onChange={(e) => handleUpdate(section, 'status', e.target.value)}>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Complete">Complete</option>
                </select>
                <select disabled={readOnly || caseData[section]?.status !== 'Complete'} value={caseData[section]?.outcome || ''} onChange={(e) => handleUpdate(section, 'outcome', e.target.value)}>
                    <option value="">Select Findings</option>
                    {outcomes.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <div className="flex flex-col gap-1" style={{ position: 'relative', width: '100%' }}>
                    {readOnly ? (
                        caseData[section]?.comments && (
                            <div style={{ padding: '0.8rem', background: '#f0f4f8', borderRadius: '8px', borderLeft: `4px solid ${color}`, marginTop: '0.5rem' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: color, marginBottom: '0.3rem', textTransform: 'uppercase' }}>{role === 'admin' ? 'Analyst Comment' : 'Note to Client'}</div>
                                <div style={{ fontSize: '0.9rem' }}>{caseData[section].comments}</div>
                            </div>
                        )
                    ) : (
                        <>
                            <textarea
                                placeholder="Add observations..."
                                style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd', minHeight: '60px' }}
                                value={localComments[section] !== undefined ? localComments[section] : (caseData[section]?.comments || '')}
                                onChange={(e) => setLocalComments({ ...localComments, [section]: e.target.value })}
                            />
                            {localComments[section] && (
                                <button className="btn-primary" style={{ padding: '0.3rem', fontSize: '0.7rem', background: color }} onClick={() => handlePostDetails(section)}>Post Findings</button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <div className="case-details flex flex-col gap-4">
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {/* 1. Objectives Section */}
                <div className="check-section card">
                    <SectionHeader title="DD Objectives & Framework" progress={caseData.objectives?.progress || 0} color="#2c3e50" />
                    <div className="flex flex-col gap-1">
                        {renderCheckItem('objectives', 'corporate', 'Corporate Verification & Structure')}
                        {renderCheckItem('objectives', 'ubo', 'UBO / Ultimate Beneficial Owner Search')}
                        {renderCheckItem('objectives', 'aml', 'AML / Sanctions / PEP Screening')}
                        {renderCheckItem('objectives', 'legal', 'Litigation & Bankruptcy Search')}
                        {renderCheckItem('objectives', 'media', 'Adverse Media & Reputation Scan')}
                    </div>
                </div>

                {/* 2. Deliverables Section */}
                <div className="check-section card">
                    <SectionHeader title="Due Diligence Deliverables" progress={caseData.deliverables?.progress || 0} color="#16a085" />
                    <div className="flex flex-col gap-1">
                        {renderCheckItem('deliverables', 'initial', 'Initial Findings / Summary')}
                        {renderCheckItem('deliverables', 'interim', 'Interim Investigation Report')}
                        {renderCheckItem('deliverables', 'final', 'Final Investigative Dossier')}
                    </div>
                </div>
            </div>

            {/* Detailed Investigation Sections (Hidden or shown beneath) */}
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                {renderDDSection('entityInfo', 'Entity & Structure Details', 'var(--pml-blue)', ['Verified Corporate Structure', 'UBO Identified', 'Dissolved/Inactive Entity', 'Complex/Opaque Structure'])}
                {renderDDSection('financialHistory', 'Financial & Credit Details', 'var(--pml-orange)', ['Healthy Credit Profile', 'Outstanding Liens/Debts', 'Bankruptcy History', 'Tax Non-Compliance'])}
                {renderDDSection('legalLitigation', 'Legal & Litigation Details', '#8e44ad', ['No Active Litigation', 'Multiple Civil Lawsuits', 'Criminal History Found', 'Regulatory Sanctions'])}
                {renderDDSection('reputationAml', 'Reputation & AML Details', 'var(--status-completed)', ['No Adverse Media', 'Sanctions/PEP Match', 'Negative Media Found', 'AML/KYC Flags'])}
            </div>

            {/* 3. Case Log Section */}
            <div className="check-section" style={{ gridColumn: '1 / -1' }}>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h4 style={{ margin: 0 }}>Progress Log & Documentation</h4>
                        {!readOnly && (
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--pml-blue)' }}>Link to Dossier</label>
                                <input
                                    type="url"
                                    placeholder="Enter link..."
                                    value={caseData.supportingMaterial || ''}
                                    onChange={(e) => onLocalUpdate && onLocalUpdate({ ...caseData, supportingMaterial: e.target.value })}
                                    style={{ fontSize: '0.8rem', padding: '0.3rem', width: '200px' }}
                                />
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2 items-stretch" style={{ marginBottom: '1rem', height: '42px' }}>
                        <input
                            type="text"
                            placeholder={readOnly ? "Add a comment or inquiry..." : "Add a progress update..."}
                            value={activeLog}
                            onChange={(e) => setActiveLog(e.target.value)}
                            style={{ flex: 1, padding: '0 1rem', height: '100%', borderRadius: '8px', border: '1px solid #ddd' }}
                        />
                        <button
                            className="btn-primary"
                            onClick={async () => {
                                if (activeLog.trim()) {
                                    await addLog(caseData.id, activeLog, role);
                                    setActiveLog('');
                                }
                            }}
                            style={{ padding: '0 2rem', height: '100%', whiteSpace: 'nowrap', borderRadius: '8px' }}
                        >
                            {readOnly ? 'Comment' : 'Log Update'}
                        </button>
                    </div>
                    <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {caseLogs.map(log => (
                            <div key={log.id} style={{ padding: '0.7rem', background: '#f8f9fa', borderRadius: '8px', position: 'relative', borderLeft: `3px solid ${log.role === 'admin' ? 'var(--pml-blue)' : 'var(--pml-orange)'}` }}>
                                <div style={{ fontSize: '0.7rem', color: '#999', position: 'absolute', top: '0.5rem', right: '0.5rem' }}>{new Date(log.timestamp).toLocaleString()}</div>
                                <div style={{ fontWeight: 'bold', fontSize: '0.8rem', color: log.role === 'admin' ? 'var(--pml-blue)' : 'var(--pml-orange)', marginBottom: '0.2rem' }}>{log.role.toUpperCase()}</div>
                                <div style={{ fontSize: '0.9rem' }}>{log.text}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DDCaseDetails;
