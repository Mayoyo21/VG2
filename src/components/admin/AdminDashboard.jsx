import React, { useState } from 'react';
import { useCMS } from '../../context/CMSContext';
import AddCaseModal from './AddCaseModal';
import CaseSummaryCards from './CaseSummaryCards';
import ClientCards from './ClientCards';
import StatsGraphs from './StatsGraphs';
import BCDashboard from './BCDashboard';
import BPDashboard from './BPDashboard';
import DDDashboard from './DDDashboard';
import UserManagement from './UserManagement';

const AdminDashboard = () => {
    const { logout, cases } = useCMS();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeModule, setActiveModule] = useState('dashboard'); // 'dashboard' | 'bc' | 'bp' | 'dd' | 'users'

    const bcCount = cases.filter(c => c.type === 'Background Check').length;
    const bpCount = cases.filter(c => c.type === 'Brand Protection').length;
    const ddCount = cases.filter(c => c.type === 'Due Diligence').length;

    return (
        <div className="admin-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header style={{
                padding: '1rem 2rem',
                background: 'var(--pml-blue)',
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 100
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' }} onClick={() => setActiveModule('dashboard')}>
                        <div style={{ width: '40px', height: '40px', backgroundColor: 'white', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px' }}>
                            <img src="/africa_pattern_secondary.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                        </div>
                        <h2 style={{ margin: 0 }}>PML AFRICA</h2>
                    </div>
                    <nav style={{ display: 'flex', gap: '1.5rem', fontSize: '1rem' }}>
                        <span style={{ cursor: 'pointer', borderBottom: activeModule === 'bc' ? '2px solid white' : 'none', opacity: activeModule === 'bc' ? 1 : 0.7 }} onClick={() => setActiveModule('bc')}>Background Checks</span>
                        <span style={{ cursor: 'pointer', borderBottom: activeModule === 'bp' ? '2px solid white' : 'none', opacity: activeModule === 'bp' ? 1 : 0.7 }} onClick={() => setActiveModule('bp')}>Brand Protection</span>
                        <span style={{ cursor: 'pointer', borderBottom: activeModule === 'dd' ? '2px solid white' : 'none', opacity: activeModule === 'dd' ? 1 : 0.7 }} onClick={() => setActiveModule('dd')}>Due Diligence</span>
                        <span style={{ cursor: 'pointer', borderBottom: activeModule === 'users' ? '2px solid white' : 'none', opacity: activeModule === 'users' ? 1 : 0.7 }} onClick={() => setActiveModule('users')}>Manage Users</span>
                    </nav>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <button
                        className="btn-orange"
                        onClick={() => setIsModalOpen(true)}
                        style={{ padding: '0.6rem 1.2rem', fontWeight: '600' }}
                    >
                        + Add Case
                    </button>
                    <div
                        onClick={logout}
                        style={{ cursor: 'pointer', padding: '0.5rem', opacity: 0.8 }}
                    >
                        Logout
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container" style={{ padding: '2rem' }}>
                {activeModule === 'dashboard' && (
                    <div className="animate-fade-in">
                        {/* Top Summary Cards */}
                        <section className="grid" style={{ marginBottom: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                            <div className="card" style={{ borderLeft: '5px solid var(--pml-blue)', cursor: 'pointer', padding: '0.8rem 1.5rem' }} onClick={() => setActiveModule('bc')}>
                                <div className="flex justify-between items-center">
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Background Checks</h3>
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--pml-blue)' }}>{bcCount}</span>
                                </div>
                            </div>
                            <div className="card" style={{ borderLeft: '5px solid var(--pml-orange)', cursor: 'pointer', padding: '0.8rem 1.5rem' }} onClick={() => setActiveModule('bp')}>
                                <div className="flex justify-between items-center">
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Brand Protection</h3>
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--pml-orange)' }}>{bpCount}</span>
                                </div>
                            </div>
                            <div className="card" style={{ borderLeft: '5px solid #8e44ad', cursor: 'pointer', padding: '0.8rem 1.5rem' }} onClick={() => setActiveModule('dd')}>
                                <div className="flex justify-between items-center">
                                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Due Diligence</h3>
                                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#8e44ad' }}>{ddCount}</span>
                                </div>
                            </div>
                        </section>

                        {/* Client Cards */}
                        <section style={{ marginBottom: '3rem' }}>
                            <h3 style={{ marginBottom: '1rem' }}>Clients</h3>
                            <ClientCards />
                        </section>

                        {/* Stats and Graphs */}
                        <section className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))' }}>
                            <CaseSummaryCards />
                            <StatsGraphs />
                        </section>
                    </div>
                )}

                {activeModule === 'bc' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: '2rem', color: 'var(--pml-blue)' }}>Background Checks</h2>
                        <BCDashboard />
                    </div>
                )}

                {activeModule === 'bp' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: '2rem', color: 'var(--pml-orange)' }}>Brand Protection</h2>
                        <BPDashboard />
                    </div>
                )}
                {activeModule === 'dd' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: '2rem', color: '#8e44ad' }}>Due Diligence</h2>
                        <DDDashboard />
                    </div>
                )}
                {activeModule === 'users' && (
                    <div className="animate-fade-in">
                        <h2 style={{ marginBottom: '2rem', color: 'var(--pml-blue)' }}>Account Management</h2>
                        <UserManagement />
                    </div>
                )}
            </main>

            {isModalOpen && <AddCaseModal onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

export default AdminDashboard;
