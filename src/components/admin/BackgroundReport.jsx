import React, { useEffect, useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import html2pdf from 'html2pdf.js';

const BackgroundReport = ({ caseId, onClose }) => {
    const { cases } = useCMS();
    const [clientAddress, setClientAddress] = useState('');
    const [loading, setLoading] = useState(true);

    const c = cases.find(item => item.id === caseId);

    useEffect(() => {
        const fetchAddress = async () => {
            if (!c?.clientName) return;
            const token = localStorage.getItem('token');
            try {
                const res = await fetch('/api/auth/clients/details', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const details = await res.json();
                    const match = details.find(d => d.client_name === c.clientName);
                    if (match) setClientAddress(match.client_address);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAddress();
    }, [c]);

    if (!c) return null;

    const getRatingColor = (outcome) => {
        if (!outcome || outcome === 'Pending') return '#f2f2f2'; // Gray for pending
        if (outcome === 'Fake Certificate' || outcome === 'Inconsistent Details' || outcome === 'Non-Existent Company') return '#FF0000'; // Red
        if (outcome === 'Criminal Record Found' || outcome === 'Inconsistent title' || outcome === 'Inconsistent work period' || outcome === 'Disfavourable Reference') return '#FFFF00'; // Yellow
        return '#4DAF31'; // Green (Genuine, Verified, etc.)
    };

    const getSectionOutcome = (section) => {
        const data = c[section] || {};
        const isEdu = section === 'education';
        const isEmp = section === 'employment';

        const list = isEdu ? data.institutions : (isEmp ? data.employers : null);

        if (list?.length > 0) {
            // Priority: Red > Yellow > Green
            const redTriggers = isEdu ? ['Fake Certificate'] : ['Non-Existent Company'];
            if (list.some(i => redTriggers.includes(i.outcome))) return redTriggers[0];

            const yellowTriggers = isEdu ? [] : ['Inconsistent title', 'Inconsistent work period', 'Disfavourable Reference'];
            if (list.some(i => yellowTriggers.includes(i.outcome))) return yellowTriggers[0];

            if (list.some(i => !i.outcome || i.outcome === 'Pending')) return 'Pending';
            return list[0].outcome;
        }
        return data.outcome;
    };

    const overallRating = () => {
        const outcomes = [
            getSectionOutcome('education'),
            c.employment?.outcome,
            c.criminal?.outcome,
            c.identity?.outcome
        ];

        // Check for Red Flags
        const redTriggers = ['Fake Certificate', 'Inconsistent Details', 'Non-Existent Company'];
        const hasRed = c.isFlagged || outcomes.some(o => redTriggers.includes(o));
        if (hasRed) return 'Red Flag';

        // Check for Yellow Flags (Some Risk)
        const yellowTriggers = ['Criminal Record Found', 'Inconsistent title', 'Inconsistent work period', 'Disfavourable Reference'];
        if (outcomes.some(o => yellowTriggers.includes(o))) return 'Some Risk Recommended';

        return 'All Good';
    };

    const ratingLabel = overallRating();
    const ratingColor = ratingLabel === 'Red Flag' ? '#FF0000' : (ratingLabel === 'Some Risk Recommended' ? '#FFFF00' : '#4DAF31');

    const handleDownloadPDF = () => {
        const element = document.querySelector('.report-pages');
        const opt = {
            margin: 0,
            filename: `${c.firstName}_${c.familyName}_Report_${c.refNumber || 'N-A'}.pdf`,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: {
                scale: 4,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                onclone: (clonedDoc) => {
                    // Remove web-only styling that messes up the PDF fit
                    const pages = clonedDoc.querySelectorAll('.A4-page');
                    pages.forEach(p => {
                        p.style.boxShadow = 'none';
                        p.style.margin = '0';
                        p.style.border = 'none';
                        p.style.width = '210mm';
                        p.style.minHeight = '297mm';
                    });
                }
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
            pagebreak: { mode: ['css', 'legacy'] }
        };

        // Use the worker API for more reliable execution
        html2pdf().set(opt).from(element).save();
    };

    return (
        <div className="report-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'white',
            zIndex: 1000,
            overflowY: 'auto',
            padding: '2rem'
        }}>
            <div className="report-actions" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem' }}>
                <button onClick={() => window.print()} className="btn-primary" style={{ padding: '0.6rem 2rem' }}>Print to PDF</button>
                <button onClick={handleDownloadPDF} className="btn-primary" style={{ padding: '0.6rem 2rem', background: '#085D84' }}>Download PDF</button>
                <button onClick={onClose} className="btn-secondary" style={{ padding: '0.6rem 2rem' }}>Close Preview</button>
            </div>

            <div className="report-pages" style={{
                width: '210mm',
                margin: '0 auto',
                fontFamily: "Candara, 'Segoe UI', sans-serif",
                color: '#333',
                fontSize: '11.5pt',
                lineHeight: '1.5'
            }}>
                {/* PAGE 1 */}
                <div className="A4-page" style={{
                    width: '210mm',
                    minHeight: '297mm',
                    position: 'relative',
                    backgroundColor: 'white',
                    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                    marginBottom: '2rem',
                    boxSizing: 'border-box',
                    padding: '2.8cm 2.25cm 2.25cm 2.54cm', // Top, Right, Bottom, Left
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {/* Header */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginBottom: '2rem' }}>
                        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                            <img src="/pml_africa_logo_official.png" alt="PML Africa" style={{ height: '90px', objectFit: 'contain' }} />
                        </div>
                        <div>
                            <div style={{ marginBottom: '0.8rem' }}>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                            <div>Our Ref: {c.refNumber}</div>
                        </div>
                    </div>

                    {/* Recipient */}
                    <div style={{ marginBottom: '1.5rem', whiteSpace: 'pre-line' }}>
                        {clientAddress || `${c.clientName}\nContact Details Required`}
                    </div>

                    <div style={{ fontWeight: 'bold', fontSize: '14pt', marginBottom: '1.2rem', textTransform: 'uppercase' }}>
                        BACKGROUND CHECK REPORT ON {c.firstName} {c.familyName} ("{c.firstName.toUpperCase()}")
                    </div>

                    {/* Scoring Card */}
                    <div style={{ marginBottom: '2rem' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '9pt' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#DDEBF7', color: 'black' }}>
                                    <th colSpan="5" style={{ border: '1px solid #333', padding: '3pt 10px', fontSize: '14pt', fontWeight: 'bold' }}>Scoring Card</th>
                                </tr>
                                <tr style={{ backgroundColor: '#F2F2F2', color: 'black' }}>
                                    <th style={{ border: '1px solid #333', padding: '3pt 6px', fontWeight: 'normal', width: '20%' }}>Academic Verification</th>
                                    <th style={{ border: '1px solid #333', padding: '3pt 6px', fontWeight: 'normal', width: '20%' }}>Employment History</th>
                                    <th style={{ border: '1px solid #333', padding: '3pt 6px', fontWeight: 'normal', width: '20%' }}>Criminal/Litigation Check</th>
                                    <th style={{ border: '1px solid #333', padding: '3pt 6px', fontWeight: 'normal', width: '20%' }}>Identity Verification</th>
                                    <th style={{ border: '1px solid #333', padding: '3pt 6px', fontWeight: 'bold', width: '20%' }}>Overall Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td style={{ border: '1px solid #333', padding: '15px', backgroundColor: getRatingColor(getSectionOutcome('education')) }}></td>
                                    <td style={{ border: '1px solid #333', padding: '15px', backgroundColor: getRatingColor(getSectionOutcome('employment')) }}></td>
                                    <td style={{ border: '1px solid #333', padding: '15px', backgroundColor: getRatingColor(c.criminal?.outcome) }}></td>
                                    <td style={{ border: '1px solid #333', padding: '15px', backgroundColor: getRatingColor(c.identity?.outcome) }}></td>
                                    <td style={{ border: '1px solid #333', padding: '15px', backgroundColor: ratingColor }}></td>
                                </tr>
                            </tbody>
                        </table>

                        {/* Key/Legend */}
                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <div style={{ width: '20px', height: '20px', backgroundColor: '#4DAF31', border: '1px solid #333' }}></div>
                                <span style={{ fontSize: '8pt', fontWeight: 'bold', color: '#666' }}>All good</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <div style={{ width: '20px', height: '20px', backgroundColor: '#FFFF00', border: '1px solid #333' }}></div>
                                <span style={{ fontSize: '8pt', fontWeight: 'bold', color: '#666' }}>More input recommended</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <div style={{ width: '20px', height: '20px', backgroundColor: '#FF0000', border: '1px solid #333' }}></div>
                                <span style={{ fontSize: '8pt', fontWeight: 'bold', color: '#666' }}>Red Flag</span>
                            </div>
                        </div>
                    </div>

                    {/* Terms of Reference */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.4rem', fontSize: '9pt' }}>Our Investigation in Detail</div>
                        <div style={{ marginBottom: '0.2rem', fontWeight: 'bold', color: '#767171', fontSize: '11.5pt' }}>TERMS OF REFERENCE</div>
                        <div style={{ marginBottom: '0.4rem', fontSize: '11.5pt' }}>Conduct a background investigation on {c.firstName} on the following terms of reference:</div>
                        <ul style={{ paddingLeft: '1.5rem', margin: 0, fontSize: '11.5pt' }}>
                            <li>Education verification</li>
                            <li>Employment history verification</li>
                            <li>Criminal/Litigation history overview</li>
                            <li>Identity verification</li>
                        </ul>
                    </div>

                    {/* Findings Header */}
                    <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.8rem', fontSize: '11.5pt', paddingBottom: '3px' }}>Our Findings</div>

                    {/* Verification Tables */}
                    {[
                        { title: 'Academic Verification', section: 'education', headers: ['Institution', 'Program', 'Status'] },
                        { title: 'Employment Verification', section: 'employment', headers: ['Employer', 'Position & Period', 'Status'] },
                        { title: 'Identity Verification', section: 'identity', headers: ['Authority', 'Outcome', 'Status'] },
                        { title: 'Criminal/Litigation Check', section: 'criminal', headers: ['Authority', 'Outcome', 'Status'] }
                    ].map((sec, i) => {
                        const sectionData = c[sec.section] || {};
                        const isEdu = sec.section === 'education';
                        const isEmp = sec.section === 'employment';
                        const list = isEdu ? sectionData.institutions : (isEmp ? sectionData.employers : null);
                        const hasList = list?.length > 0;

                        return (
                            <div key={i} style={{ marginBottom: '1rem' }}>
                                <div style={{ backgroundColor: '#085D84', color: 'white', padding: '3px 10px', fontSize: '9pt', fontWeight: 'bold', textAlign: 'center' }}>{sec.title}</div>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', tableLayout: 'fixed' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f2f2f2' }}>
                                            <th style={{ border: '1px solid #333', padding: '3pt 5px', width: '12%' }}>Rating</th>
                                            <th style={{ border: '1px solid #333', padding: '3pt 5px', width: '38%', textAlign: 'left' }}>{sec.headers[0]}</th>
                                            <th style={{ border: '1px solid #333', padding: '3pt 5px', width: '38%', textAlign: 'left' }}>{sec.headers[1]}</th>
                                            <th style={{ border: '1px solid #333', padding: '3pt 5px', width: '12%' }}>{sec.headers[2]}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {hasList ? (
                                            list.map((item, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ border: '1px solid #333', backgroundColor: getRatingColor(item.outcome) }}></td>
                                                    <td style={{ border: '1px solid #333', padding: '3pt 5px', wordBreak: 'break-word' }}>{isEdu ? item.institution : item.employer}</td>
                                                    <td style={{ border: '1px solid #333', padding: '3pt 5px', wordBreak: 'break-word' }}>{isEdu ? item.program : item.position}</td>
                                                    <td style={{ border: '1px solid #333', padding: '3pt 5px', textAlign: 'center' }}>{item.status}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td style={{ border: '1px solid #333', backgroundColor: getRatingColor(sectionData.outcome) }}></td>
                                                <td style={{ border: '1px solid #333', padding: '3pt 6px' }}>
                                                    {sectionData.authority ? `Government of ${sectionData.authority}` : (sec.section === 'education' ? 'Kenyatta University' : (sec.section === 'employment' ? 'Sandstorm Africa Ltd' : 'Government of Kenya'))}
                                                </td>
                                                <td style={{ border: '1px solid #333', padding: '3pt 6px' }}>
                                                    {sectionData.outcome || 'Verified'}
                                                </td>
                                                <td style={{ border: '1px solid #333', padding: '3pt 6px', textAlign: 'center' }}>
                                                    {sectionData.status || 'Finalized'}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })}

                    {/* Closing Remarks */}
                    <div style={{ marginTop: 'auto', paddingTop: '1rem', fontSize: '11.5pt' }}>
                        <div style={{ marginBottom: '0.8rem' }}>For additional comments, check the Annex.</div>

                        <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.4rem' }}>CLOSING REMARKS</div>
                        <div style={{ paddingTop: '0.4rem' }}>
                            Digitally verified and generated by the PML AFRICA Case Management System on {new Date().toLocaleString('en-GB', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                            })}
                        </div>
                    </div>

                    {/* Footer - Only on Page 1 (using margin-top to push it but allow relative space) */}
                    <div className="report-footer" style={{
                        marginTop: '1.5cm',
                        textAlign: 'center',
                        fontFamily: "Candara, 'Segoe UI', sans-serif",
                        fontSize: '9pt',
                        color: '#666'
                    }}>
                        <div style={{ borderTop: '1px solid #666', width: '100%', marginBottom: '0.5rem' }}></div>
                        <div>Protection Masters Trading Limited | Nairobi, Kenya</div>
                        <div>pmlafrica.com</div>
                    </div>
                </div>

                {/* PAGE 2 */}
                <div className="A4-page" style={{
                    width: '210mm',
                    minHeight: '297mm',
                    backgroundColor: 'white',
                    boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                    boxSizing: 'border-box',
                    padding: '2.8cm 2.25cm 2.25cm 2.54cm',
                    fontFamily: "Candara, 'Segoe UI', sans-serif",
                    position: 'relative', // Necessary for absolute watermark
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    {/* Watermark */}
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '80%',
                        opacity: '0.08',
                        zIndex: 0,
                        pointerEvents: 'none',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}>
                        <img src="/africa_pattern_secondary.png" alt="" style={{ width: '100%', height: 'auto', objectFit: 'contain' }} />
                    </div>

                    <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1.5rem', fontSize: '14pt', borderBottom: '1.5px solid #333', paddingBottom: '3px' }}>Annex - Summary of Comments</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                { label: 'Education Verification', comments: c.education?.comments },
                                { label: 'Employment History', comments: c.employment?.comments },
                                { label: 'Criminal/Litigation History', comments: c.criminal?.comments },
                                { label: 'Identity Verification', comments: c.identity?.comments }
                            ].map((item, idx) => (
                                <div key={idx} style={{ padding: '0.8rem', border: '1px solid #ddd', borderRadius: '4px', background: 'rgba(252, 252, 252, 0.8)' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '9pt', color: '#085D84', marginBottom: '0.4rem', textTransform: 'uppercase' }}>{item.label}</div>
                                    <div style={{ fontSize: '11.5pt', fontStyle: item.comments ? 'normal' : 'italic', color: item.comments ? '#333' : '#999' }}>
                                        {item.comments || 'No specific comments logged for this category.'}
                                    </div>
                                </div>
                            ))}
                            {c.flags?.length > 0 && (
                                <div style={{ padding: '0.8rem', border: '1px solid #C53030', borderRadius: '4px', background: 'rgba(255, 245, 245, 0.8)' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '9pt', color: '#C53030', marginBottom: '0.4rem', textTransform: 'uppercase' }}>Critical Flags & Findings</div>
                                    <ul style={{ paddingLeft: '1.2rem', margin: 0 }}>
                                        {c.flags.map((f, i) => <li key={i} style={{ fontSize: '11.5pt', marginBottom: '0.4rem' }}><strong>{f.type}</strong>: {f.details}</li>)}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @page {
                    size: A4;
                    margin: 0;
                }
                @media print {
                    .report-actions { display: none !important; }
                    body { background: white !important; margin: 0; padding: 0; }
                    .report-overlay { position: static !important; padding: 0 !important; }
                    .report-pages { width: 210mm !important; margin: 0 !important; }
                    .A4-page { 
                        box-shadow: none !important; 
                        margin: 0 !important; 
                        border: none !important; 
                        width: 210mm !important; 
                        min-height: 297mm !important; 
                        height: auto !important;
                        page-break-after: always !important; 
                        display: flex !important;
                        flex-direction: column !important;
                    }
                    .report-footer {
                        position: running(footer);
                    }
                }
            `}</style>
        </div>
    );
};

export default BackgroundReport;
