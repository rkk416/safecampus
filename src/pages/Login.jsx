// src/pages/Login.jsx
// Supabase-backed login and student registration page.
// Preserves the existing visual design exactly.
// Registration tab added alongside Sign In.

import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Mail, Shield, User, AlertCircle } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

function Login() {
  const { user, login, register, loading } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab]           = useState('signin');  // 'signin' | 'register'
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError]       = useState('');
  const [info, setInfo]         = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="login-page">
        <div className="login-card">
          <p style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>Restoring session…</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setSubmitting(true);

    const result = await login(email, password);

    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.message);
    }
    setSubmitting(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    const result = await register(email, password, fullName);

    if (result.success) {
      if (result.requiresConfirmation) {
        setInfo(result.message);
        setTab('signin');
        setEmail(email);
        setPassword('');
        setFullName('');
      } else {
        navigate('/dashboard', { replace: true });
      }
    } else {
      setError(result.message);
    }
    setSubmitting(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="brand-icon login-brand-icon">
            <ShieldCheck size={27} />
          </div>
          <h1>SafeCampus</h1>
          <p>Campus Safety &amp; Incident Reporting</p>
        </div>

        {/* Tab Switcher */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab ${tab === 'signin' ? 'active' : ''}`}
            onClick={() => { setTab('signin'); setError(''); setInfo(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`login-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => { setTab('register'); setError(''); setInfo(''); }}
          >
            Create Account
          </button>
        </div>

        {info && (
          <div className="login-info-notice">
            <ShieldCheck size={16} />
            <span>{info}</span>
          </div>
        )}

        {/* SIGN IN FORM */}
        {tab === 'signin' && (
          <>
            <div className="login-heading">
              <h2>Welcome back</h2>
              <p>Sign in to access your safety portal.</p>
            </div>

            <form onSubmit={handleSignIn}>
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
                  autoComplete="email"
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
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="login-error">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="login-submit" disabled={submitting}>
                {submitting ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="login-footer">
              SafeCampus · Campus Safety Portal
            </div>
          </>
        )}

        {/* REGISTER FORM */}
        {tab === 'register' && (
          <>
            <div className="login-heading">
              <h2>Create your account</h2>
              <p>New students can register here. All accounts start as Student role.</p>
            </div>

            <form onSubmit={handleRegister}>
              <label htmlFor="fullName">Full Name</label>
              <div className="login-input">
                <User size={18} />
                <input
                  id="fullName"
                  type="text"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  minLength={2}
                  autoComplete="name"
                />
              </div>

              <label htmlFor="regEmail">Email Address</label>
              <div className="login-input">
                <Mail size={18} />
                <input
                  id="regEmail"
                  type="email"
                  placeholder="Your university email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <label htmlFor="regPassword">Password</label>
              <div className="login-input">
                <LockKeyhole size={18} />
                <input
                  id="regPassword"
                  type="password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>

              {error && (
                <div className="login-error">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="login-submit" disabled={submitting}>
                {submitting ? 'Creating account…' : 'Create Account'}
              </button>

              <p className="register-note">
                <Shield size={14} />
                Security staff accounts are set up by an administrator.
              </p>
            </form>

            <div className="login-footer">
              SafeCampus · Campus Safety Portal
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;
