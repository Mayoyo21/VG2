import React, { useState } from 'react';
import { useCMS } from '../context/CMSContext';

const Login = ({ targetRole, onBack }) => {
    const { login } = useCMS();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const lowerUsername = username.toLowerCase();
        const result = await login(lowerUsername, password);

        if (!result.success) {
            setError(result.error || 'Invalid credentials');
        } else if (targetRole && result.role !== targetRole) {
            setError(`Access Denied: You are attempting to log into the ${targetRole.toUpperCase()} portal with a ${result.role.toUpperCase()} account.`);
        }
    };

    const isClient = targetRole === 'client';

    return (
        <div style={{
            height: '100vh',
            width: '100%',
            backgroundColor: '#085D84', // Same Blue Background
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative'
        }}>
            {/* Back to Landing Page */}
            <button
                onClick={onBack}
                style={{
                    position: 'absolute',
                    top: '2.5rem',
                    left: '2.5rem',
                    background: 'none',
                    color: 'white',
                    padding: '0.8rem 1.5rem',
                    border: '2px solid white',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                    borderRadius: '8px',
                    cursor: 'pointer'
                }}
            >
                &larr; BACK
            </button>

            <div style={{
                padding: '3rem',
                width: '100%',
                maxWidth: '450px',
                backgroundColor: 'white',
                borderRadius: '16px',
                boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
                textAlign: 'center',
                position: 'relative'
            }}>
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                    <img src="/africa_pattern_secondary.png" alt="Logo" style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
                </div>
                <h2 style={{
                    color: isClient ? '#E66F1A' : '#085D84',
                    margin: 0,
                    fontSize: '2.2rem',
                    fontWeight: '900',
                    letterSpacing: '1px'
                }}>
                    {isClient ? 'CLIENT PORTAL' : 'ADMIN LOGIN'}
                </h2>
                <div style={{
                    width: '60px',
                    height: '4px',
                    backgroundColor: isClient ? '#E66F1A' : '#085D84',
                    margin: '1rem auto 2.5rem'
                }} />

                {error && (
                    <div style={{
                        padding: '1rem',
                        backgroundColor: '#FFF5F5',
                        color: '#C53030',
                        borderRadius: '8px',
                        marginBottom: '2rem',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        border: '1px solid #FEB2B2'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
                    <div style={{ textAlign: 'left' }}>
                        <label style={{ fontWeight: '700', color: '#4A5568', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                            EMAIL ADDRESS
                        </label>
                        <input
                            type="email"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder={isClient ? "e.g. client@company.com" : "e.g. admin@pmlafrica.com"}
                            style={{
                                width: '100%',
                                padding: '1.1rem',
                                borderRadius: '8px',
                                border: '2px solid #E2E8F0',
                                backgroundColor: '#F7FAFC',
                                fontSize: '1rem',
                                color: '#2D3748'
                            }}
                        />
                    </div>
                    <div style={{ textAlign: 'left' }}>
                        <label style={{ fontWeight: '700', color: '#4A5568', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'block' }}>
                            PASSWORD
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                            style={{
                                width: '100%',
                                padding: '1.1rem',
                                borderRadius: '8px',
                                border: '2px solid #E2E8F0',
                                backgroundColor: '#F7FAFC',
                                fontSize: '1rem',
                                color: '#2D3748'
                            }}
                        />
                    </div>
                    <button
                        type="submit"
                        style={{
                            marginTop: '1rem',
                            padding: '1.2rem',
                            width: '100%',
                            fontSize: '1.1rem',
                            fontWeight: '800',
                            borderRadius: '8px',
                            backgroundColor: isClient ? '#E66F1A' : '#085D84',
                            color: 'white',
                            border: 'none',
                            cursor: 'pointer',
                            boxShadow: '0 10px 15px rgba(0,0,0,0.1)',
                            transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                        onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                    >
                        SECURE LOG IN
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
