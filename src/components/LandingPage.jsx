import React, { useState } from 'react';
import Login from './Login';

const LandingPage = () => {
    const [loginMode, setLoginMode] = useState(null); // 'admin' | 'client' | null

    if (loginMode) {
        return <Login targetRole={loginMode} onBack={() => setLoginMode(null)} />;
    }

    return (
        <div style={{
            height: '100vh',
            width: '100%',
            backgroundColor: '#085D84',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
            color: 'white',
            margin: 0,
            padding: 0,
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            overflow: 'hidden'
        }}>
            {/* Top Right Admin Login - Africa Logo Map */}
            <div
                onClick={() => setLoginMode('admin')}
                style={{
                    position: 'absolute',
                    top: '2rem',
                    right: '2rem',
                    cursor: 'pointer',
                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    zIndex: 9999,
                    padding: '1rem'
                }}
                className="admin-map-btn"
                title="Admin Access"
            >
                <div style={{
                    width: '80px',
                    height: '80px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999
                }}>
                    <img
                        src="/africa_pattern_logo.png"
                        alt="Africa Pattern Logo"
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                </div>
            </div>

            {/* Center Content - Ultra Minimalist Professional Header */}
            <div style={{ textAlign: 'center', maxWidth: '800px', zIndex: 10 }}>
                <h1 style={{
                    fontSize: '4.5rem',
                    fontWeight: '300',
                    marginBottom: '0.5rem',
                    letterSpacing: '12px',
                    opacity: 0.95,
                    textShadow: '0 4px 15px rgba(0,0,0,0.2)'
                }}>
                    PML AFRICA
                </h1>
                <div style={{
                    width: '50px',
                    height: '2px',
                    backgroundColor: '#E66F1A',
                    margin: '0 auto 4rem',
                    boxShadow: '0 0 10px rgba(230, 111, 26, 0.5)'
                }} />

                {/* Minimalist Professional Sign In Button */}
                <button
                    onClick={() => setLoginMode('client')}
                    style={{
                        backgroundColor: 'transparent',
                        color: 'white',
                        padding: '1.2rem 4.5rem',
                        fontSize: '1.1rem',
                        fontWeight: '500',
                        borderRadius: '2px',
                        border: '1px solid rgba(255, 255, 255, 0.5)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        textTransform: 'uppercase',
                        letterSpacing: '4px',
                        outline: 'none'
                    }}
                    className="main-signin-btn"
                >
                    Sign In
                </button>
            </div>

            {/* Subtle Footer */}
            <div style={{ position: 'absolute', bottom: '3rem', opacity: '0.4', fontSize: '0.8rem', letterSpacing: '3px', fontWeight: '300', textAlign: 'center' }}>
                <div style={{ marginBottom: '0.5rem' }}>BESPOKE INVESTIGATIVE SERVICES IN AFRICA</div>
                <div style={{ fontSize: '0.7rem' }}>SECURE CASE MANAGEMENT SYSTEM</div>
            </div>

            <style>{`
                .admin-map-btn:hover {
                    transform: scale(1.15) rotate(2deg);
                }
                .main-signin-btn:hover {
                    background-color: white;
                    color: #085D84;
                    border-color: white;
                    letter-spacing: 6px;
                    padding-left: 5rem;
                    padding-right: 5rem;
                }
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;500;900&display=swap');
            `}</style>
        </div>
    );
};

export default LandingPage;
