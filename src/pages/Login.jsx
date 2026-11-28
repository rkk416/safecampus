
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Mail, Shield } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        const result = login(email, password);

        if (result.success) {
            navigate('/dashboard', { replace: true });
        } else {
            setError(result.message);
        }
    };

    const fillDemo = (role) => {
        if (role === 'student') {
            setEmail('student@campus.edu');
            setPassword('student123');
        } else {
            setEmail('security@campus.edu');
            setPassword('security123');
        }
        setError('');
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-brand">
                    <div className="brand-icon login-brand-icon">
                        <ShieldCheck size={27} />
                    </div>
                    <h1>SafeCampus</h1>
                    <p>Campus Safety & Incident Reporting</p>
                </div>

                <div className="login-heading">
                    <h2>Welcome back</h2>
                    <p>Sign in to access your safety portal.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label htmlFor="email">Email Address</label>
                    <div className="login-input">
                        <Mail size={18} />
                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <label htmlFor="password">Password</label>
                    <div className="login-input">
                        <LockKeyhole size={18} />
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <div className="login-error">{error}</div>}

                    <button type="submit" className="login-submit">
                        Sign In
                    </button>
                </form>

                <div className="demo-section">
                    <p className="demo-title">DEMO ACCOUNTS</p>

                    <button
                        type="button"
                        className="demo-button"
                        onClick={() => fillDemo('student')}
                    >
                        <ShieldCheck size={17} />
                        <span>Use Student Account</span>
                    </button>

                    <button
                        type="button"
                        className="demo-button"
                        onClick={() => fillDemo('security')}
                    >
                        <Shield size={17} />
                        <span>Use Security Account</span>
                    </button>
                </div>

                <div className="login-footer">
                    SafeCampus · Campus Safety Portal
                </div>
            </div>
        </div>
    );
}

export default Login;
