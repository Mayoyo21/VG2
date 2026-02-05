import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';

const SectionHeader = ({ title, progress, color }) => (
    <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0.8rem 1rem',
        background: '#f8f9fa',
        borderRadius: '8px',
        marginBottom: '1rem',
        borderLeft: `4px solid ${color || 'var(--pml-orange)'}`
    }}>
        <h4 style={{ margin: 0, fontSize: '1rem' }}>{title}</h4>
        <span style={{ fontWeight: 'bold', color: color || 'var(--pml-orange)' }}>{progress}%</span>
    </div>
);

const BPCaseDetails = ({ caseData, readOnly = false, onLocalUpdate }) => {
    const { addLog, logs, role, updateCase } = useCMS();
    const [activeLog, setActiveLog] = useState('');
    const [localText, setLocalText] = useState({});
    const [activeCommentSection, setActiveCommentSection] = useState(null); // 'intel', 'enforcement', 'prosecution', 'destruction_dates', 'destruction_cert', 'log'

    const calculatePhaseProgress = (phaseData, totalWeights) => {
        let score = 0;
        let total = 0;
        for (const [field, weight] of Object.entries(totalWeights)) {
            total += weight;
            if (phaseData[field] && phaseData[field] !== '' && phaseData[field] !== 'Pending') {
                score += weight;
            }
        }
        return total === 0 ? 0 : Math.round((score / total) * 100);
    };

    const handleUpdate = (phase, field, value) => {
        if (readOnly) return;
        const updatedPhase = { ...caseData[phase], [field]: value };

        const weights = {
            intel: { targetType: 15, estimatedStock: 15, employees: 10, location: 20, samplePurchase: 15, vehicles: 10, keyPersons: 15 },
            enforcement: { complaintFile: 20, complaintFee: 20, agency: 20, seizureQuantity: 20, seizureValue: 20 },
            prosecution: { leaReports: 40, penaltyMethod: 30, fines: 30 }
        };

        const phaseProgress = calculatePhaseProgress(updatedPhase, weights[phase] || {});
        const newCaseData = { ...caseData, [phase]: { ...updatedPhase, progress: phaseProgress } };

        const aggregate = Math.round(
            ((newCaseData.intel?.progress || 0) +
                (newCaseData.enforcement?.progress || 0) +
                (newCaseData.prosecution?.progress || 0)) / 3
        );

        if (onLocalUpdate) onLocalUpdate({ ...newCaseData, progress: aggregate });
    };

    const handlePostDetails = async (phase, field, label) => {
        const text = localText[`${phase}_${field}`];
        if (!text) return;
        if (window.confirm('Do you want to make these changes live?')) {
            const updatedPhase = { ...caseData[phase], [field]: text };

            const weights = {
                intel: { targetType: 15, estimatedStock: 15, employees: 10, location: 20, samplePurchase: 15, vehicles: 10, keyPersons: 15 },
                enforcement: { complaintFile: 20, complaintFee: 20, agency: 20, seizureQuantity: 20, seizureValue: 20 },
                prosecution: { leaReports: 40, penaltyMethod: 30, fines: 30 }
            };

            const phaseProgress = calculatePhaseProgress(updatedPhase, weights[phase] || {});
            const newCaseData = { ...caseData, [phase]: { ...updatedPhase, progress: phaseProgress } };

            const aggregate = Math.round(
                ((newCaseData.intel?.progress || 0) +
                    (newCaseData.enforcement?.progress || 0) +
                    (newCaseData.prosecution?.progress || 0)) / 3
            );

            const finalData = { ...newCaseData, progress: aggregate };

            if (onLocalUpdate) onLocalUpdate(finalData);
            await updateCase(caseData.id, finalData);

            await addLog(caseData.id, `Update in ${phase} (${label}): ${text}`, role);
            setLocalText({ ...localText, [`${phase}_${field}`]: '' });
            alert('Details posted successfully.');
        }
    };

    const caseLogs = logs.filter(l => l.caseId === caseData.id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    const targetTypes = ['Retail shop', 'Wholesale Shop', 'Retail/Wholesale Shop', 'Warehouse', 'Factory'];
    const stockOptions = ['0 - 20', '21 - 100', '101 – 500', '501 – 1,000', '1,001 – 2,500', '2,501 – 5,000', '5,001 – 8,000', '8,001 – 10,000', '10,000 – 20,000', '20ft Container', '40ft Container'];
    const employeeOptions = ['Below 5', '5 – 10', 'Above 10'];
    const agencies = [
        'The Anti-Counterfeit Agency – KN', 'The Directorate of Criminal Investigations', 'The Fair Competition Commission – TZ',
        'The Tanzania Official Seed Certification Institute', 'The Kenya Revenue Authority', 'The Tanzania Revenue Authority The Customs Authority',
        'The Uganda Registration Services Bureau', 'The Intellectual Property Unit - ZM', 'The Kenya Bureau of Standards', 'The Tanzania Bureau of Standards'
    ];

    const renderPhaseTextbox = (phase, field, label, placeholder = "", maxLength = null) => (
        <div style={{ marginBottom: '1rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', display: 'block', marginBottom: '0.3rem' }}>{label}</label>
            <div style={{ position: 'relative' }}>
                <textarea
                    disabled={readOnly}
                    placeholder={placeholder}
                    maxLength={maxLength}
                    value={localText[`${phase}_${field}`] !== undefined ? localText[`${phase}_${field}`] : (caseData[phase]?.[field] || '')}
                    onChange={(e) => setLocalText({ ...localText, [`${phase}_${field}`]: e.target.value })}
                    style={{ minHeight: '60px' }}
                />
                {!readOnly && localText[`${phase}_${field}`] && (
                    <button className="btn-primary" style={{ width: '100%', padding: '0.3rem', fontSize: '0.7rem', marginTop: '0.2rem' }} onClick={() => handlePostDetails(phase, field, label)}>Confirm Entry</button>
                )}
            </div>
        </div>
    );

    const AdditionalCommentsToggle = ({ section }) => (
        <div style={{ borderTop: '1px solid #eee', marginTop: '1rem', paddingTop: '1rem' }}>
            <button
                className="glass"
                style={{
                    width: '100%',
                    fontSize: '0.8rem',
                    padding: '0.5rem',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: activeCommentSection === section ? 'var(--pml-orange)' : 'inherit',
                    borderColor: activeCommentSection === section ? 'var(--pml-orange)' : '#eee'
                }}
                onClick={() => setActiveCommentSection(activeCommentSection === section ? null : section)}
            >
                {activeCommentSection === section ? 'Hide Additional Comments' : 'Include Additional Comments'}
            </button>
            {activeCommentSection === section && (
                <div style={{ marginTop: '0.8rem' }}>
                    {renderPhaseTextbox(section, 'comments', 'Additional Comments', 'Type comments...', section === 'prosecution' ? 200 : null)}
                </div>
            )}
        </div>
    );

    return (
        <div className="case-details flex flex-col gap-2">
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>

                {/* Intel Phase */}
                <div className="card" style={{ borderTop: '5px solid var(--pml-blue)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                        <SectionHeader title="Intel Phase" progress={caseData.intel?.progress || 0} color="var(--pml-blue)" />
                        <div className="flex flex-col gap-1">
                            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Target Type</label>
                                    <select disabled={readOnly} value={caseData.intel?.targetType || ''} onChange={(e) => handleUpdate('intel', 'targetType', e.target.value)}>
                                        <option value="">Select</option>
                                        {targetTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Employees</label>
                                    <select disabled={readOnly} value={caseData.intel?.employees || ''} onChange={(e) => handleUpdate('intel', 'employees', e.target.value)}>
                                        <option value="">Select</option>
                                        {employeeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group flex flex-col" style={{ marginBottom: '1rem' }}>
                                <label style={{ fontSize: '0.75rem' }}>Estimated Stock</label>
                                <select disabled={readOnly} value={caseData.intel?.estimatedStock || ''} onChange={(e) => handleUpdate('intel', 'estimatedStock', e.target.value)}>
                                    <option value="">Select</option>
                                    {stockOptions.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>

                            {renderPhaseTextbox('intel', 'location', 'Location (Geotag)', 'Paste Geotag link...')}
                            {renderPhaseTextbox('intel', 'samplePurchase', 'Sample Purchase', 'Details of sample purchase...')}
                            {renderPhaseTextbox('intel', 'vehicles', 'Associated Vehicles', 'License plates, descriptions...')}
                            {renderPhaseTextbox('intel', 'keyPersons', 'Key Persons/Contacts', 'Names, phone numbers...')}
                        </div>
                    </div>
                    <AdditionalCommentsToggle section="intel" />
                </div>

                {/* Enforcement Phase */}
                <div className="card" style={{ borderTop: '5px solid var(--pml-orange)', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                        <SectionHeader title="Enforcement" progress={caseData.enforcement?.progress || 0} color="var(--pml-orange)" />
                        <div className="flex flex-col gap-1">
                            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Complaint File</label>
                                    <select disabled={readOnly} value={caseData.enforcement?.complaintFile || ''} onChange={(e) => handleUpdate('enforcement', 'complaintFile', e.target.value)}>
                                        <option value="">Select</option>
                                        <option value="Submitted">Submitted</option>
                                        <option value="Pending">Pending</option>
                                    </select>
                                </div>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Complaint Fee</label>
                                    <select disabled={readOnly} value={caseData.enforcement?.complaintFee || ''} onChange={(e) => handleUpdate('enforcement', 'complaintFee', e.target.value)}>
                                        <option value="">Select</option>
                                        <option value="Paid">Paid</option>
                                        <option value="Not Required">Not Required</option>
                                        <option value="Pending">Pending</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group flex flex-col" style={{ marginBottom: '1rem' }}>
                                <label style={{ fontSize: '0.75rem' }}>Enforcement Agency</label>
                                <select disabled={readOnly} value={caseData.enforcement?.agency || ''} onChange={(e) => handleUpdate('enforcement', 'agency', e.target.value)}>
                                    <option value="">Select</option>
                                    {agencies.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>

                            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Seizure Quantity</label>
                                    <input
                                        disabled={readOnly}
                                        type="text"
                                        placeholder="Qty"
                                        value={caseData.enforcement?.seizureQuantity || ''}
                                        onChange={(e) => handleUpdate('enforcement', 'seizureQuantity', e.target.value)}
                                    />
                                </div>
                                <div className="form-group flex flex-col">
                                    <label style={{ fontSize: '0.75rem' }}>Seizure Value</label>
                                    <input
                                        disabled={readOnly}
                                        type="text"
                                        placeholder="Value"
                                        value={caseData.enforcement?.seizureValue || ''}
                                        onChange={(e) => handleUpdate('enforcement', 'seizureValue', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <AdditionalCommentsToggle section="enforcement" />
                </div>

                {/* Prosecution Phase */}
                <div className="card" style={{ borderTop: '5px solid #FFBF00', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                        <SectionHeader title="Prosecution" progress={caseData.prosecution?.progress || 0} color="#FFBF00" />
                        <div className="flex flex-col gap-1">
                            <div className="form-group flex flex-col">
                                <label style={{ fontSize: '0.75rem' }}>LEA Reports</label>
                                <select disabled={readOnly} value={caseData.prosecution?.leaReports || ''} onChange={(e) => handleUpdate('prosecution', 'leaReports', e.target.value)}>
                                    <option value="">Select</option>
                                    <option value="Analysis and Price List Reports Submitted">Analysis and Price List Reports Submitted</option>
                                    <option value="Pending Analysis and Price List Reports">Pending Analysis and Price List Reports</option>
                                </select>
                            </div>
                            <div className="form-group flex flex-col" style={{ marginBottom: '1rem' }}>
                                <label style={{ fontSize: '0.75rem' }}>Penalty Method</label>
                                <select disabled={readOnly} value={caseData.prosecution?.penaltyMethod || ''} onChange={(e) => handleUpdate('prosecution', 'penaltyMethod', e.target.value)}>
                                    <option value="">Select</option>
                                    <option value="Court Proceedings">Court Proceedings</option>
                                    <option value="Alternative Dispute Resolution">Alternative Dispute Resolution</option>
                                </select>
                            </div>

                            {renderPhaseTextbox('prosecution', 'fines', 'Fine(s)', 'Enter fine details...')}
                        </div>
                    </div>
                    <AdditionalCommentsToggle section="prosecution" />
                </div>

                {/* Destruction Phase */}
                <div className="card" style={{ borderTop: '5px solid #A9D08E', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ flex: 1 }}>
                        <SectionHeader title="Destruction" progress={caseData.destruction?.progress || 0} color="#A9D08E" />
                        <div className="flex flex-col gap-1">
                            <button
                                className="glass"
                                style={{ textAlign: 'left', fontWeight: 'bold', padding: '0.8rem', color: activeCommentSection === 'destruction_dates' ? 'var(--pml-blue)' : 'inherit' }}
                                onClick={() => setActiveCommentSection(activeCommentSection === 'destruction_dates' ? null : 'destruction_dates')}
                            >
                                {activeCommentSection === 'destruction_dates' ? 'Hide Destruction Dates' : 'Show Destruction Dates'}
                            </button>
                            {activeCommentSection === 'destruction_dates' && (
                                <div style={{ border: '1px solid #eee', padding: '0.8rem', borderRadius: '8px', background: '#fcfcfc' }}>
                                    {renderPhaseTextbox('destruction', 'dates', 'Destruction Dates', 'Enter dates...')}
                                </div>
                            )}

                            <button
                                className="glass"
                                style={{ textAlign: 'left', fontWeight: 'bold', padding: '0.8rem', color: activeCommentSection === 'destruction_cert' ? 'var(--pml-blue)' : 'inherit' }}
                                onClick={() => setActiveCommentSection(activeCommentSection === 'destruction_cert' ? null : 'destruction_cert')}
                            >
                                {activeCommentSection === 'destruction_cert' ? 'Hide Destruction Certificate' : 'Show Destruction Certificate'}
                            </button>
                            {activeCommentSection === 'destruction_cert' && (
                                <div style={{ border: '1px solid #eee', padding: '0.8rem', borderRadius: '8px', background: '#fcfcfc' }}>
                                    {renderPhaseTextbox('destruction', 'certificate', 'Destruction Certificate', 'Certificate details...')}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Log */}
            <div className="card" style={{ marginTop: '1rem' }}>
                <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                        <h4 style={{ margin: 0 }}>Progress Log</h4>
                        {!readOnly && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--pml-orange)' }}>Supporting Material Link</label>
                                <input
                                    type="url"
                                    placeholder="Enter URL..."
                                    value={caseData.supportingMaterial || ''}
                                    onChange={(e) => onLocalUpdate && onLocalUpdate({ ...caseData, supportingMaterial: e.target.value })}
                                    style={{ fontSize: '0.8rem', padding: '0.3rem', width: '250px', border: '1px solid #eee', borderRadius: '4px' }}
                                />
                            </div>
                        )}
                    </div>
                    {!readOnly && activeCommentSection !== 'log' && (
                        <button className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }} onClick={() => setActiveCommentSection('log')}>Log Progress</button>
                    )}
                </div>

                {!readOnly && activeCommentSection === 'log' && (
                    <div className="flex flex-col gap-1" style={{ marginBottom: '1rem', background: '#f0f7ff', padding: '1rem', borderRadius: '8px' }}>
                        <textarea
                            placeholder="Type progress entry or log..."
                            value={activeLog}
                            onChange={(e) => setActiveLog(e.target.value)}
                            style={{ minHeight: '80px', background: 'white' }}
                        />
                        <div className="flex gap-1">
                            <button className="glass" style={{ flex: 1 }} onClick={() => setActiveCommentSection(null)}>Cancel</button>
                            <button className="btn-primary" style={{ flex: 2 }} onClick={async () => {
                                if (activeLog.trim()) {
                                    if (window.confirm('Post this log?')) {
                                        await addLog(caseData.id, activeLog, role);
                                        setActiveLog('');
                                        setActiveCommentSection(null);
                                    }
                                }
                            }}>Publish Log</button>
                        </div>
                    </div>
                )}

                {readOnly && (
                    <div className="flex gap-1" style={{ marginBottom: '1.5rem' }}>
                        <input
                            type="text"
                            placeholder="Add a comment or inquiry..."
                            value={activeLog}
                            onChange={(e) => setActiveLog(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button className="btn-primary" onClick={async () => {
                            if (activeLog.trim() && window.confirm('Send inquiry?')) {
                                await addLog(caseData.id, activeLog, role);
                                setActiveLog('');
                            }
                        }}>Send</button>
                    </div>
                )}

                <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {caseLogs.map(log => (
                        <div key={log.id} style={{
                            padding: '1rem',
                            background: '#fcfcfc',
                            borderRadius: '8px',
                            position: 'relative',
                            border: '1px solid #eee',
                            borderLeft: `4px solid ${log.role === 'admin' ? 'var(--pml-blue)' : 'var(--pml-orange)'}`
                        }}>
                            <div style={{ fontSize: '0.65rem', color: '#999', position: 'absolute', top: '0.5rem', right: '0.5rem', fontWeight: 'bold' }}>
                                {new Date(log.timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div style={{ fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '0.3rem', color: log.role === 'admin' ? 'var(--pml-blue)' : 'var(--pml-orange)' }}>
                                {log.role.toUpperCase()}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#444', lineHeight: '1.4' }}>{log.text}</div>
                        </div>
                    ))}
                    {caseLogs.length === 0 && <div style={{ textAlign: 'center', opacity: 0.4, padding: '2rem' }}>No log entries yet.</div>}
                </div>
            </div>

            <style>{`
                textarea { width: 100%; padding: 0.8rem; border: 1px solid #ddd; border-radius: 6px; font-family: inherit; font-size: 0.9rem; resize: vertical; }
                textarea:focus { border-color: var(--pml-blue); outline: none; }
                .phase-section { height: 100%; }
                .card { height: 100%; display: flex; flex-direction: column; overflow: hidden; }
                .form-group select, .form-group input { width: 100%; padding: 0.6rem; border: 1px solid #eee; border-radius: 4px; font-size: 0.85rem; }
                .form-group label { margin-bottom: 0.2rem; font-weight: 600; color: #666; }
            `}</style>
        </div>
    );
};

export default BPCaseDetails;
