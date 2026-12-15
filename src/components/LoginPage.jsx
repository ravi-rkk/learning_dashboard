import { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  CheckCircle2,
  MessageSquareText,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  User,
  ArrowRight,
  X,
} from 'lucide-react';
import { USERS } from '../data';
import { T, FONTS } from '../tokens';
import './LoginPage.css';

const HIGHLIGHTS = [
  {
    icon: BookOpen,
    title: '9 Curated Engineering Tracks',
    desc: 'Full Stack, Frontend, Backend, DevOps, System Design, DSA, Java, Spring Boot & GenAI.',
  },
  {
    icon: CheckCircle2,
    title: 'Split-Pane Course Player',
    desc: 'Read structured markdown lessons, diagrams, and code snippets with live progress tracking.',
  },
  {
    icon: MessageSquareText,
    title: 'Interactive Interview Prep',
    desc: 'Practice real technical Q&As with topic filters and custom mix-and-shuffle drills.',
  },
];

export default function LoginPage({ onLogin, users = USERS }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [emailOrUser, setEmailOrUser] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [forgotModal, setForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [googlePrompt, setGooglePrompt] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (!emailOrUser.trim() || !password) {
        setError('Please fill in all required fields.');
        triggerShake();
        return;
      }
      const username = emailOrUser.includes('@') ? emailOrUser.split('@')[0] : emailOrUser.trim();
      onLogin(username);
      return;
    }

    const cleanInput = emailOrUser.trim().toLowerCase();
    let matchedUser = null;

    if (users[cleanInput]) {
      matchedUser = cleanInput;
    } else {
      const prefix = cleanInput.includes('@') ? cleanInput.split('@')[0] : cleanInput;
      if (users[prefix]) {
        matchedUser = prefix;
      }
    }

    if (matchedUser && users[matchedUser] === password) {
      onLogin(matchedUser);
    } else {
      setError('Invalid username or password. Use one of the demo accounts below.');
      triggerShake();
    }
  };

  const handleGoogleLogin = (role = 'admin') => {
    setEmailOrUser(role);
    setPassword(role === 'admin' ? 'admin123' : 'dev123');
    setGooglePrompt(false);
    onLogin(role);
  };

  const handleDemoFill = (u, p) => {
    setEmailOrUser(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="devatlas-login-page" style={{ fontFamily: FONTS.body, background: T.bg }}>
      <div className="devatlas-login-card">
        {/* ── LEFT PANEL: Academy Showcase ── */}
        <div className="devatlas-login-left">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 mb-8">
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: T.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(0, 86, 210, 0.35)',
                }}
              >
                <GraduationCap size={21} strokeWidth={2} />
              </div>
              <div>
                <div style={{ fontFamily: FONTS.heading, fontWeight: 800, fontSize: 18, color: '#ffffff', lineHeight: 1.1 }}>
                  DevAtlas
                </div>
                <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>
                  Developer Academy
                </div>
              </div>
            </div>

            {/* Hero Copy */}
            <div
              style={{
                display: 'inline-block',
                fontFamily: FONTS.mono,
                fontSize: 10.5,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#93c5fd',
                background: 'rgba(0, 86, 210, 0.22)',
                border: '1px solid rgba(147, 197, 253, 0.25)',
                borderRadius: 999,
                padding: '4px 11px',
                marginBottom: 16,
              }}
            >
              Structured Learning Hub
            </div>

            <h2
              style={{
                fontFamily: FONTS.heading,
                fontSize: 28,
                fontWeight: 800,
                color: '#ffffff',
                lineHeight: 1.22,
                letterSpacing: '-0.02em',
                margin: '0 0 12px',
              }}
            >
              Master Full-Stack Engineering &amp; System Design
            </h2>

            <p style={{ fontSize: 14, color: '#d1d5db', lineHeight: 1.6, margin: '0 0 28px' }}>
              Your personal curriculum for technical mastery—organized study tracks, rich code notes, and interview drills in one workspace.
            </p>

            {/* Feature Highlights */}
            <div className="flex flex-col gap-4">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3.5">
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 9,
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#60a5fa',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <Icon size={17} strokeWidth={1.9} />
                  </div>
                  <div>
                    <div style={{ fontFamily: FONTS.heading, fontSize: 13.5, fontWeight: 700, color: '#ffffff', marginBottom: 2 }}>
                      {title}
                    </div>
                    <div style={{ fontSize: 12.5, color: '#9ca3af', lineHeight: 1.45 }}>
                      {desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Subtle Footer Pill */}
          <div
            className="mt-8 pt-4 flex items-center justify-between text-xs"
            style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', color: '#9ca3af' }}
          >
            <span>Synced with Supabase Notebook</span>
            <span style={{ fontFamily: FONTS.mono, color: '#93c5fd' }}>v2.0</span>
          </div>
        </div>

        {/* ── RIGHT PANEL: Clean Auth Form ── */}
        <div className="devatlas-login-right">
          {/* Top Mode Toggle */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2 lg:hidden">
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: T.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                }}
              >
                <GraduationCap size={17} />
              </div>
              <span style={{ fontFamily: FONTS.heading, fontWeight: 800, fontSize: 16, color: T.text }}>
                DevAtlas
              </span>
            </div>

            <div
              className="ml-auto inline-flex"
              style={{
                background: T.surface2,
                border: `1px solid ${T.border}`,
                borderRadius: 8,
                padding: 3,
              }}
            >
              {[
                { id: 'login', label: 'Sign In' },
                { id: 'signup', label: 'Sign Up' },
              ].map(tab => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode(tab.id);
                    }}
                    style={{
                      padding: '5px 14px',
                      borderRadius: 6,
                      border: 'none',
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 500,
                      background: active ? '#ffffff' : 'transparent',
                      color: active ? T.text : T.muted,
                      boxShadow: active ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Container */}
          <div className={`my-auto ${shake ? 'devatlas-shake' : ''}`}>
            <div className="mb-6">
              <h1
                style={{
                  fontFamily: FONTS.heading,
                  fontSize: 25,
                  fontWeight: 800,
                  color: T.text,
                  margin: '0 0 6px',
                  letterSpacing: '-0.02em',
                }}
              >
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p style={{ fontSize: 13.5, color: T.muted, margin: 0 }}>
                {mode === 'login'
                  ? 'Sign in to continue your learning tracks and study notes.'
                  : 'Get instant access to all tracks and interview practice.'}
              </p>
            </div>

            {/* Quick Demo Fill */}
            <div
              className="flex items-center gap-2 flex-wrap mb-5"
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: '#f8fafc',
                border: `1px solid ${T.border}`,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: T.muted, marginRight: 2 }}>
                Demo Access:
              </span>
              <button
                type="button"
                onClick={() => handleDemoFill('admin', 'admin123')}
                className={`devatlas-demo-chip ${emailOrUser === 'admin' ? 'active' : ''}`}
              >
                <ShieldCheck size={14} />
                <span>Admin (Full Edit)</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('dev', 'dev123')}
                className={`devatlas-demo-chip ${emailOrUser === 'dev' ? 'active' : ''}`}
              >
                <User size={14} />
                <span>Student (Read)</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="signup-fullname" className="devatlas-label">
                    Full Name
                  </label>
                  <input
                    id="signup-fullname"
                    type="text"
                    placeholder="Alex Rivera"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="da-input"
                    required
                  />
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="devatlas-label">
                  Username or Email
                </label>
                <input
                  id="login-email"
                  type="text"
                  placeholder={mode === 'signup' ? 'you@example.com' : 'admin or dev'}
                  value={emailOrUser}
                  onChange={(e) => setEmailOrUser(e.target.value)}
                  className="da-input"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="devatlas-label" style={{ marginBottom: 0 }}>
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setForgotModal(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        fontSize: 12,
                        fontWeight: 600,
                        color: T.primary,
                        cursor: 'pointer',
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div style={{ position: 'relative' }}>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="da-input"
                    style={{ paddingRight: 42 }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: T.muted,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      padding: 4,
                    }}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="flex items-center gap-2"
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    fontSize: 12.5,
                    fontWeight: 500,
                  }}
                >
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <button id="login-btn" type="submit" className="da-btn da-btn-primary da-btn-lg da-btn-block">
                <span>{mode === 'login' ? 'Sign In to Dashboard' : 'Create Account'}</span>
                <ArrowRight size={16} />
              </button>

              <div className="flex items-center gap-3 my-1">
                <span style={{ flex: 1, height: 1, background: T.border }} />
                <span style={{ fontSize: 12, color: T.dim, fontWeight: 500 }}>or</span>
                <span style={{ flex: 1, height: 1, background: T.border }} />
              </div>

              <button
                type="button"
                className="da-btn da-btn-secondary da-btn-lg da-btn-block"
                onClick={() => setGooglePrompt(true)}
              >
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          </div>

          <div className="mt-6 text-center" style={{ fontSize: 12, color: T.muted }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode(mode === 'login' ? 'signup' : 'login');
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                fontWeight: 600,
                color: T.primary,
                cursor: 'pointer',
              }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModal && (
        <div className="devatlas-modal-backdrop" onClick={() => setForgotModal(false)}>
          <div className="devatlas-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 style={{ fontFamily: FONTS.heading, fontSize: 17, fontWeight: 700, color: T.text, margin: 0 }}>
                Reset your password
              </h3>
              <button
                type="button"
                className="devatlas-modal-close"
                onClick={() => setForgotModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 13, color: T.muted, margin: '0 0 16px', lineHeight: 1.5 }}>
              Enter your email for recovery instructions, or sign in with the demo credentials below.
            </p>

            {forgotSent ? (
              <div
                className="flex items-center gap-2 mb-4"
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  color: '#0e8a4b',
                  fontSize: 13,
                }}
              >
                <CheckCircle2 size={16} />
                <span>Recovery link sent to <strong>{forgotEmail}</strong>.</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setForgotSent(true);
                }}
              >
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="da-input mb-3"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
                <button type="submit" className="da-btn da-btn-primary da-btn-lg da-btn-block mb-4">
                  Send Recovery Link
                </button>
              </form>
            )}

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: '#f8fafc',
                border: `1px solid ${T.border}`,
                fontSize: 12.5,
                color: T.muted,
                lineHeight: 1.7,
              }}
            >
              <div style={{ fontWeight: 700, color: T.text, marginBottom: 2 }}>Demo Accounts:</div>
              <div>Admin: <code>admin</code> / <code>admin123</code></div>
              <div>Student: <code>dev</code> / <code>dev123</code></div>
            </div>
          </div>
        </div>
      )}

      {/* Google Demo Account Picker Modal */}
      {googlePrompt && (
        <div className="devatlas-modal-backdrop" onClick={() => setGooglePrompt(false)}>
          <div className="devatlas-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.15C3.26 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.26C.46 8.17 0 9.97 0 12s.46 3.83 1.26 5.42l4.02-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.26 6.58l4.02 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                <h3 style={{ fontFamily: FONTS.heading, fontSize: 17, fontWeight: 700, color: T.text, margin: 0 }}>
                  Continue with Google
                </h3>
              </div>
              <button
                type="button"
                className="devatlas-modal-close"
                onClick={() => setGooglePrompt(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 13, color: T.muted, margin: '0 0 16px' }}>
              Choose a demo profile to sign in to <strong>DevAtlas</strong>:
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                className="devatlas-google-account"
                onClick={() => handleGoogleLogin('admin')}
              >
                <div className="devatlas-google-avatar" style={{ background: T.primary, color: '#fff' }}>
                  <ShieldCheck size={17} />
                </div>
                <div className="text-left">
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: T.text }}>Admin Instructor</div>
                  <div style={{ fontSize: 12, color: T.muted }}>admin@devatlas.dev · Full edit access</div>
                </div>
              </button>

              <button
                type="button"
                className="devatlas-google-account"
                onClick={() => handleGoogleLogin('dev')}
              >
                <div className="devatlas-google-avatar" style={{ background: T.surface2, color: T.text }}>
                  <User size={17} />
                </div>
                <div className="text-left">
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: T.text }}>Student Learner</div>
                  <div style={{ fontSize: 12, color: T.muted }}>dev@devatlas.dev · Read &amp; progress</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
