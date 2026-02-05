import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import BackgroundReport from './BackgroundReport';

const SectionHeader = ({ title, progress }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.8rem 1rem', background: '#f8f9fa', borderRadius: '8px', marginBottom: '1rem', borderLeft: '4px solid var(--pml-blue)' }}>
        <h4 style={{ margin: 0, fontSize: '1rem' }}>{title}</h4>
        <span style={{ fontWeight: 'bold', color: 'var(--pml-blue)' }}>{progress}%</span>
    </div>
);

const COUNTRIES = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua & Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
    "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
    "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia",
    "DR Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
    "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary",
    "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan",
    "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
    "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar",
    "Romania", "Russia", "Rwanda", "Saint Kitts & Nevis", "Saint Lucia", "Saint Vincent", "Samoa", "San Marino", "Sao Tome & Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
    "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad & Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

const BCCaseDetails = ({ caseData, readOnly = false, onLocalUpdate }) => {
    const { addLog, logs, role, updateCase } = useCMS();
    const [activeLog, setActiveLog] = useState('');
    const [localComments, setLocalComments] = useState({}); // Tracking unposted comments
    const [showReport, setShowReport] = useState(false);

    const calculateSectionProgress = (fields, section) => {
        let score = 0;
        if (fields.initiated) score += 33;

        const isDynamic = (section === 'education' && fields.institutions?.length > 0) ||
            (section === 'employment' && fields.employers?.length > 0);

        if (isDynamic) {
            const list = section === 'education' ? fields.institutions : fields.employers;
            const allFinalized = list.every(item => item.status === 'Finalized');
            const allHaveOutcomes = list.every(item => item.outcome && item.outcome !== '');
            if (allFinalized) score += 33;
            if (allHaveOutcomes) score += 34;
        } else {
            if (fields.status === 'Finalized') score += 33;
            if (fields.outcome && fields.outcome !== '') score += 34;
        }
        return score;
    };

    const handleUpdate = (section, updates) => {
        if (readOnly) return;

        let updatedSection;
        if (typeof updates === 'string') {
            // Legacy support for single field update: handleUpdate(section, field, value)
            // But wait, the arguments are actually (section, field, value)
            return;
        }

        // New signature: handleUpdate(section, { field: value, ... })
        updatedSection = { ...caseData[section], ...updates };

        const sectionProgress = calculateSectionProgress(updatedSection, section);
        const newCaseData = { ...caseData, [section]: { ...updatedSection, progress: sectionProgress } };
        const sections = ['education', 'employment', 'criminal', 'identity'];
        const totalProgress = Math.round(sections.reduce((acc, s) => acc + (newCaseData[s]?.progress || 0), 0) / sections.length);

        if (onLocalUpdate) {
            onLocalUpdate({ ...newCaseData, progress: totalProgress });
        }
    };

    // Modified handleUpdate to support both (section, field, value) and (section, updatesObject)
    const handleFieldUpdate = (section, field, value) => {
        handleUpdate(section, { [field]: value });
    };

    const handlePostDetails = async (section) => {
        const text = localComments[section];
        if (!text) return;
        if (window.confirm('Do you want to make these changes live?')) {
            const updatedSection = { ...caseData[section], comments: text };
            const sectionProgress = calculateSectionProgress(updatedSection, section);
            const newCaseData = { ...caseData, [section]: { ...updatedSection, progress: sectionProgress } };
            const sections = ['education', 'employment', 'criminal', 'identity'];
            const totalProgress = Math.round(sections.reduce((acc, s) => acc + (newCaseData[s]?.progress || 0), 0) / sections.length);
            const finalData = { ...newCaseData, progress: totalProgress };

            if (onLocalUpdate) onLocalUpdate(finalData);
            await updateCase(caseData.id, finalData);

            await addLog(caseData.id, `Update in ${section}: ${text}`, role);
            setLocalComments({ ...localComments, [section]: '' });
            alert('Details posted successfully.');
        }
    };

    const handleAddFlag = (type) => {
        if (!type) return;
        const currentFlags = caseData.flags || [];
        if (currentFlags.find(f => f.type === type)) return;
        const newFlags = [...currentFlags, { type, details: '' }];
        if (onLocalUpdate) onLocalUpdate({ ...caseData, flags: newFlags, isFlagged: true });
    };

    const handleUpdateFlagDetails = (index, details) => {
        const newFlags = [...(caseData.flags || [])];
        newFlags[index].details = details;
        if (onLocalUpdate) onLocalUpdate({ ...caseData, flags: newFlags });
    };

    const handlePostFlag = async (index) => {
        const flag = caseData.flags[index];
        if (window.confirm('Do you want to make these changes live?')) {
            await updateCase(caseData.id, caseData);
            await addLog(caseData.id, `RED FLAG: ${flag.type} - ${flag.details}`, 'admin');
            alert('Flag details posted and saved.');
        }
    };

    const caseLogs = logs.filter(l => l.caseId === caseData.id);

    const renderCheckGroup = (section, title, outcomes) => {
        const isEducation = section === 'education';
        const isEmployment = section === 'employment';
        const isDynamic = isEducation || isEmployment;

        const listCount = caseData[section]?.[isEducation ? 'institutionsCount' : 'employersCount'] || 0;
        const list = caseData[section]?.[isEducation ? 'institutions' : 'employers'] || [];

        const hasRedFlag = isDynamic
            ? list.some(item => ['Fake Certificate', 'Non-Existent Company'].includes(item.outcome))
            : ['Fake Certificate', 'Criminal Record Found', 'Inconsistent Details'].includes(caseData[section]?.outcome);

        const handleListItemUpdate = (index, field, value) => {
            const newList = [...list];
            if (!newList[index]) {
                newList[index] = isEducation
                    ? { institution: '', program: '', status: 'Pending', outcome: '' }
                    : { employer: '', position: '', status: 'Pending', outcome: '' };
            }
            newList[index] = { ...newList[index], [field]: value };
            handleUpdate(section, { [isEducation ? 'institutions' : 'employers']: newList });
        };

        return (
            <div className="check-section" style={hasRedFlag ? { border: '2px solid #C53030', background: '#FFF5F5', borderRadius: '12px', padding: '1rem' } : {}}>
                <SectionHeader title={title} progress={caseData[section]?.progress || 0} />
                <div className="flex flex-col gap-1 items-start">
                    <label className="flex items-center gap-1" style={{ width: 'auto' }}>
                        <input type="checkbox" disabled={readOnly} checked={caseData[section]?.initiated || false} onChange={(e) => handleFieldUpdate(section, 'initiated', e.target.checked)} />
                        Initiate {caseData[section]?.initiated && <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>({new Date().toLocaleDateString()})</span>}
                    </label>

                    {(section === 'criminal' || section === 'identity') && caseData[section]?.initiated && (
                        <div style={{ width: '100%', marginTop: '0.5rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '0.2rem' }}>Authority</label>
                            <select
                                style={{ width: '100%', padding: '0.4rem', borderRadius: '4px', border: '1px solid #ddd' }}
                                disabled={readOnly}
                                value={caseData[section]?.authority || ''}
                                onChange={(e) => handleFieldUpdate(section, 'authority', e.target.value)}
                            >
                                <option value="">Select Country</option>
                                {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    )}

                    {isDynamic && caseData[section]?.initiated && (
                        <div style={{ width: '100%', marginTop: '0.5rem', animation: 'fadeIn 0.3s ease' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Number of {isEducation ? 'Institutions' : 'Employers'}</label>
                            <select
                                style={{ width: '100%', marginTop: '0.2rem', padding: '0.3rem', borderRadius: '4px', border: '1px solid var(--pml-blue)' }}
                                disabled={readOnly}
                                value={listCount}
                                onChange={(e) => {
                                    const count = parseInt(e.target.value);
                                    const newList = [...list];
                                    if (newList.length < count) {
                                        for (let i = newList.length; i < count; i++) {
                                            newList.push(isEducation
                                                ? { institution: '', program: '', status: 'Pending', outcome: '' }
                                                : { employer: '', position: '', status: 'Pending', outcome: '' });
                                        }
                                    } else {
                                        newList.length = count;
                                    }
                                    handleUpdate(section, {
                                        [isEducation ? 'institutionsCount' : 'employersCount']: count,
                                        [isEducation ? 'institutions' : 'employers']: newList
                                    });
                                }}
                            >
                                <option value="0">Select Count</option>
                                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
                            </select>

                            {listCount > 0 && (
                                <div style={{
                                    marginTop: '1rem',
                                    width: '100%',
                                    overflowX: 'auto',
                                    padding: '0.5rem',
                                    background: '#fff',
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                    border: '1px solid #eee',
                                    animation: 'slideDown 0.3s ease'
                                }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt' }}>
                                        <thead>
                                            <tr style={{ background: '#f8f9fa' }}>
                                                <th style={{ border: '1px solid #ddd', padding: '6px' }}>{isEducation ? 'Institution' : 'Employer'}</th>
                                                <th style={{ border: '1px solid #ddd', padding: '6px' }}>{isEducation ? 'Program' : 'Position & Period'}</th>
                                                <th style={{ border: '1px solid #ddd', padding: '6px' }}>Status</th>
                                                <th style={{ border: '1px solid #ddd', padding: '6px' }}>Outcome</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {Array.from({ length: listCount }).map((_, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ border: '1px solid #ddd', padding: '2px' }}>
                                                        <input
                                                            type="text"
                                                            placeholder={isEducation ? "University name..." : "Company name..."}
                                                            style={{ width: '100%', border: 'none', padding: '4px', background: 'transparent', fontSize: 'inherit' }}
                                                            value={list[idx]?.[isEducation ? 'institution' : 'employer'] || ''}
                                                            onChange={(e) => handleListItemUpdate(idx, isEducation ? 'institution' : 'employer', e.target.value)}
                                                            disabled={readOnly}
                                                        />
                                                    </td>
                                                    <td style={{ border: '1px solid #ddd', padding: '2px' }}>
                                                        <input
                                                            type="text"
                                                            placeholder={isEducation ? "e.g. BCom" : "e.g. Analyst, 2020-2022"}
                                                            style={{ width: '100%', border: 'none', padding: '4px', background: 'transparent', fontSize: 'inherit' }}
                                                            value={list[idx]?.[isEducation ? 'program' : 'position'] || ''}
                                                            onChange={(e) => handleListItemUpdate(idx, isEducation ? 'program' : 'position', e.target.value)}
                                                            disabled={readOnly}
                                                        />
                                                    </td>
                                                    <td style={{ border: '1px solid #ddd', padding: '2px' }}>
                                                        <select
                                                            style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 'inherit' }}
                                                            value={list[idx]?.status || 'Pending'}
                                                            onChange={(e) => handleListItemUpdate(idx, 'status', e.target.value)}
                                                            disabled={readOnly}
                                                        >
                                                            <option value="Pending">Pending</option>
                                                            <option value="Finalized">Finalized</option>
                                                        </select>
                                                    </td>
                                                    <td style={{ border: '1px solid #ddd', padding: '2px' }}>
                                                        <select
                                                            style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 'inherit' }}
                                                            value={list[idx]?.outcome || ''}
                                                            onChange={(e) => handleListItemUpdate(idx, 'outcome', e.target.value)}
                                                            disabled={readOnly || list[idx]?.status !== 'Finalized'}
                                                        >
                                                            <option value="">Outcome</option>
                                                            {outcomes.map(o => <option key={o} value={o}>{o}</option>)}
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {!isDynamic && (
                        <>
                            <select style={{ width: '100%', marginTop: '0.5rem' }} disabled={readOnly || !caseData[section]?.initiated} value={caseData[section]?.status || 'Pending'} onChange={(e) => handleFieldUpdate(section, 'status', e.target.value)}>
                                <option value="Pending">Pending</option>
                                <option value="Finalized">Finalized</option>
                            </select>
                            <select disabled={readOnly || caseData[section]?.status !== 'Finalized'} value={caseData[section]?.outcome || ''} onChange={(e) => handleFieldUpdate(section, 'outcome', e.target.value)}>
                                <option value="">Select Outcome</option>
                                {outcomes.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </>
                    )}

                    <div className="flex flex-col gap-1" style={{ position: 'relative', width: '100%', marginTop: '0.5rem' }}>
                        {readOnly ? (
                            caseData[section]?.comments && (
                                <div style={{ padding: '0.8rem', background: '#f0f4f8', borderRadius: '8px', borderLeft: '4px solid var(--pml-blue)', marginTop: '0.5rem' }}>
                                    <div style={{ fontSize: '0.7rem', fontWeight: 'bold', color: 'var(--pml-blue)', marginBottom: '0.3rem', textTransform: 'uppercase' }}>Admin Comment</div>
                                    <div style={{ fontSize: '0.9rem' }}>{caseData[section].comments}</div>
                                </div>
                            )
                        ) : (
                            <>
                                <textarea
                                    placeholder="Additional Comments"
                                    style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd', width: '100%' }}
                                    value={localComments[section] !== undefined ? localComments[section] : (caseData[section]?.comments || '')}
                                    onChange={(e) => setLocalComments({ ...localComments, [section]: e.target.value })}
                                />
                                {localComments[section] && (
                                    <button className="btn-primary" style={{ padding: '0.3rem', fontSize: '0.7rem' }} onClick={() => handlePostDetails(section)}>Post Details</button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="case-details grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '2rem', position: 'relative' }}>
            {!readOnly && role === 'admin' && (
                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginBottom: '-1rem' }}>
                    <button
                        className="btn-primary"
                        style={{ padding: '0.6rem 2rem', background: '#085D84', boxShadow: '0 4px 10px rgba(8, 93, 132, 0.2)' }}
                        onClick={() => setShowReport(true)}
                    >
                        📄 Generate Final Report
                    </button>
                </div>
            )}

            {showReport && <BackgroundReport caseId={caseData.id} onClose={() => setShowReport(false)} />}

            {renderCheckGroup('education', 'Education Verification', ['Genuine Certificate', 'Fake Certificate', 'Ongoing Studies'])}
            {renderCheckGroup('employment', 'Employment Verification', ['Positively Verified', 'Non-Existent Company', 'Inconsistent title', 'Inconsistent work period', 'Disfavourable Reference'])}
            {renderCheckGroup('criminal', 'Criminal/Litigation Check', ['No Criminal Record Found', 'Criminal Record Found'])}
            {renderCheckGroup('identity', 'Identity Check', ['Verified', 'Inconsistent Details'])}


            <div className="check-section" style={{ gridColumn: '1 / -1' }}>
                <div className="grid" style={{ gridTemplateColumns: readOnly ? '1fr' : '1fr 2fr', gap: '2rem' }}>
                    {!readOnly && (
                        <div className="card" style={{ background: '#FFF5F5', border: '1px solid #FED7D7' }}>
                            <h4 style={{ color: '#C53030', marginBottom: '1rem' }}>Raise Red Flag(s)</h4>
                            <select style={{ width: '100%', marginBottom: '1rem' }} onChange={(e) => handleAddFlag(e.target.value)}>
                                <option value="">Add Flag Type</option>
                                {['CV Gap', 'Non-existent Company(s)', 'Fake Certificate', 'Poor Professional Reference', 'Misrepresentation', 'Adverse Social Media Footprint'].map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                            <div className="flex flex-col gap-2">
                                {(caseData.flags || []).map((flag, idx) => (
                                    <div key={idx} style={{ padding: '0.5rem', background: 'white', borderRadius: '8px', border: '1px solid #FED7D7' }}>
                                        <div style={{ fontWeight: 'bold', color: '#C53030', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                                            {flag.type}
                                            <button onClick={() => {
                                                const nextFlags = caseData.flags.filter((_, i) => i !== idx);
                                                if (onLocalUpdate) onLocalUpdate({ ...caseData, flags: nextFlags, isFlagged: nextFlags.length > 0 });
                                            }} style={{ background: 'none', color: '#666', fontSize: '1rem' }}>×</button>
                                        </div>
                                        <textarea
                                            placeholder="Flag details..."
                                            style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}
                                            value={flag.details}
                                            onChange={(e) => handleUpdateFlagDetails(idx, e.target.value)}
                                        />
                                        <button className="btn-primary" style={{ width: '100%', padding: '0.3rem', fontSize: '0.7rem' }} onClick={() => handlePostFlag(idx)}>Post Details</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {readOnly && caseData.flags?.length > 0 && (
                        <div className="card" style={{ background: '#FFF5F5', border: '1px solid #FED7D7' }}>
                            <h4 style={{ color: '#C53030', marginBottom: '1rem' }}>Red Flags Raised</h4>
                            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                {caseData.flags.map((f, i) => (
                                    <div key={i} style={{ padding: '0.5rem', background: 'white', borderRadius: '8px' }}>
                                        <div style={{ fontWeight: 'bold' }}>{f.type}</div>
                                        <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>{f.details || 'No details added.'}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="card" style={{ gridColumn: readOnly && !caseData.isFlagged ? '1 / -1' : 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h4 style={{ margin: 0 }}>Progress Log</h4>
                            {!readOnly && (
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--pml-blue)' }}>Supporting Material Link</label>
                                    <input
                                        type="url"
                                        placeholder="Enter URL..."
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
                                placeholder={readOnly ? "Add a comment or inquiry..." : "Log progress..."}
                                value={activeLog}
                                onChange={(e) => setActiveLog(e.target.value)}
                                style={{ flex: 1, padding: '0 1rem', height: '100%', borderRadius: '8px', border: '1px solid #ddd' }}
                            />
                            <button
                                className="btn-primary"
                                onClick={async () => { if (activeLog.trim()) { await addLog(caseData.id, activeLog, role); setActiveLog(''); } }}
                                style={{ padding: '0 2rem', height: '100%', whiteSpace: 'nowrap', borderRadius: '8px' }}
                            >
                                {readOnly ? 'Comment' : 'Log'}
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
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideDown {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};
export default BCCaseDetails;
