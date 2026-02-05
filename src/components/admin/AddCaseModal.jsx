import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';

const AddCaseModal = ({ onClose }) => {
    const { addCase } = useCMS();
    const [type, setType] = useState('Background Check');
    const [formData, setFormData] = useState({
        refNumber: '',
        clientName: '',
        firstName: '',
        familyName: '',
        targetName: '',
        country: '',
        cv: false,
        id: false,
        consent: false,
        academicCertificates: false,
        kraPin: false,
        supportingMaterial: '',
        timeline: '7'
    });

    const [clientNames, setClientNames] = useState([]);

    useEffect(() => {
        const fetchClients = async () => {
            const token = localStorage.getItem('token');
            try {
                const res = await fetch('/api/auth/clients', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setClientNames(data);
                }
            } catch (err) {
                console.error('Failed to fetch clients:', err);
            }
        };
        fetchClients();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (window.confirm('Save changes and make them live?')) {
            addCase({ ...formData, type });
            onClose();
        }
    };

    // Comprehensive list of countries
    const countries = [
        "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
        "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
        "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo, Democratic Republic of the", "Congo, Republic of the", "Costa Rica", "Côte d’Ivoire", "Croatia", "Cuba", "Cyprus", "Czech Republic",
        "Denmark", "Djibouti", "Dominica", "Dominican Republic",
        "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
        "Fiji", "Finland", "France",
        "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
        "Haiti", "Honduras", "Hungary",
        "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
        "Jamaica", "Japan", "Jordan",
        "Kazakhstan", "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
        "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
        "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
        "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
        "Oman",
        "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
        "Qatar",
        "Romania", "Russia", "Rwanda",
        "Saint Kitts and Neviss", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
        "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
        "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
        "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
        "Yemen",
        "Zambia", "Zimbabwe"
    ];

    return (
        <div className="modal-overlay" style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
        }}>
            <div className="glass" style={{
                width: '90%',
                maxWidth: '650px',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '2.5rem',
                background: 'white'
            }}>
                <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ color: 'var(--pml-blue)', margin: 0 }}>Create New Case</h2>
                    <button onClick={onClose} style={{ background: 'none', fontSize: '2rem', lineHeight: 1, color: '#999' }}>&times;</button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="form-group flex flex-col">
                        <label>Case Type</label>
                        <select value={type} onChange={(e) => {
                            setType(e.target.value);
                            if (e.target.value === 'Due Diligence') {
                                setFormData(prev => ({ ...prev, timeline: '45' }));
                            } else {
                                setFormData(prev => ({ ...prev, timeline: '7' }));
                            }
                        }} required>
                            <option value="Background Check">Background Check</option>
                            <option value="Brand Protection">Brand Protection</option>
                            <option value="Due Diligence">Due Diligence</option>
                        </select>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                        <div className="form-group flex flex-col">
                            <label>Ref Number*</label>
                            <input type="text" value={formData.refNumber} onChange={(e) => setFormData({ ...formData, refNumber: e.target.value })} required placeholder="e.g. BC/2026/001" />
                        </div>
                        <div className="form-group flex flex-col">
                            <label>Client Name*</label>
                            <select
                                value={formData.clientName}
                                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                                required
                            >
                                <option value="">Select Created Client</option>
                                {clientNames.map(name => <option key={name} value={name}>{name}</option>)}
                            </select>
                        </div>
                    </div>

                    {type === 'Background Check' ? (
                        <>
                            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                                <div className="form-group flex flex-col">
                                    <label>First Name*</label>
                                    <input type="text" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} required placeholder="Candidate First Name" />
                                </div>
                                <div className="form-group flex flex-col">
                                    <label>Family Name*</label>
                                    <input type="text" value={formData.familyName} onChange={(e) => setFormData({ ...formData, familyName: e.target.value })} required placeholder="Candidate Family Name" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'block', marginBottom: '1rem' }}>Required Documents / Consents</label>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                                    gap: '1rem',
                                    padding: '1rem',
                                    background: '#fcfcfc',
                                    borderRadius: '8px',
                                    border: '1px solid #eee'
                                }}>
                                    {[
                                        { id: 'cv', label: 'CV' },
                                        { id: 'id', label: 'ID Document' },
                                        { id: 'consent', label: 'Signed Consent' },
                                        { id: 'academicCertificates', label: 'Academic Certificates' },
                                        { id: 'kraPin', label: 'KRA PIN' }
                                    ].map(item => (
                                        <label key={item.id} style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.8rem',
                                            fontSize: '0.9rem',
                                            cursor: 'pointer',
                                            userSelect: 'none'
                                        }}>
                                            <input
                                                type="checkbox"
                                                checked={formData[item.id]}
                                                onChange={(e) => setFormData({ ...formData, [item.id]: e.target.checked })}
                                                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                                            />
                                            {item.label}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="form-group flex flex-col">
                            <label>{type === 'Due Diligence' ? 'Subject / Entity Name*' : 'Target Name*'}</label>
                            <input type="text" value={formData.targetName} onChange={(e) => setFormData({ ...formData, targetName: e.target.value })} required placeholder={type === 'Due Diligence' ? "Target Company or Individual" : "Target Entity Name"} />
                        </div>
                    )}

                    <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                        <div className="form-group flex flex-col">
                            <label>Country*</label>
                            <select value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })} required>
                                <option value="">Select Country</option>
                                {countries.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="form-group flex flex-col">
                            <label>Timeline (Days)*</label>
                            <select value={formData.timeline} onChange={(e) => setFormData({ ...formData, timeline: e.target.value })} required>
                                {[...Array(90)].map((_, i) => <option key={i + 1} value={i + 1}>{i + 1} Day{i > 0 && 's'}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="form-group flex flex-col">
                        <label>Supporting Material Link (URL)*</label>
                        <input type="url" value={formData.supportingMaterial} onChange={(e) => setFormData({ ...formData, supportingMaterial: e.target.value })} required placeholder="https://cloud-storage.com/docs/..." />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} style={{ flex: 1, padding: '1rem', background: '#f5f5f5', color: '#333' }}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" style={{ flex: 2, padding: '1rem' }}>
                            Submit Case
                        </button>
                    </div>
                </form>
            </div>
            <style>{`
                .form-group label { font-weight: 600; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--pml-blue); }
                .form-group input, .form-group select { padding: 0.8rem; border: 1px solid #ddd; border-radius: 6px; font-size: 0.95rem; }
                .form-group input:focus, .form-group select:focus { border-color: var(--pml-blue); outline: none; box-shadow: 0 0 0 2px rgba(8,93,132,0.1); }
            `}</style>
        </div>
    );
};

export default AddCaseModal;
