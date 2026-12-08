import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  LogOut,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Shield,
  LayoutDashboard,
  Info,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';
import { ClientPortalDesk } from '../components/client/ClientPortalDesk';

export interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'admin';
  onOpenInquiry: (plan?: string) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: Record<string, string | number | boolean>
          ) => void;
        };
      };
    };
  }
}

const GoogleLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const AuthPage: React.FC<AuthPageProps> = ({
  initialMode = 'login',
  onOpenInquiry,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = usePlatform();
  const routeState = (location.state as { fromEnquiry?: boolean; plan?: string } | null) || null;
  const fromEnquiry = Boolean(routeState?.fromEnquiry);
  const enquiryPlan = routeState?.plan;
  const {
    user,
    isAdmin,
    adminConfigured,
    googleClientId,
    isGoogleConfigured,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogleJwt,
    loginAsAdmin,
    setupFirstAdmin,
    logout,
  } = useAuth();

  const searchTab = new URLSearchParams(location.search).get('tab');
  const resolvedInitialMode: 'login' | 'register' | 'admin' =
    searchTab === 'admin'
      ? 'admin'
      : searchTab === 'register'
        ? 'register'
        : initialMode;

  const [mode, setMode] = useState<'login' | 'register' | 'admin'>(resolvedInitialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showGoogleSetupHint, setShowGoogleSetupHint] = useState(false);

  const googleBtnHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(resolvedInitialMode);
    setErrorMsg('');
  }, [resolvedInitialMode]);

  // Load Google Identity Services (GIS) when VITE_GOOGLE_CLIENT_ID is configured
  useEffect(() => {
    if (!isGoogleConfigured || user || mode === 'admin') return;

    let cancelled = false;

    const initGoogleButton = () => {
      if (cancelled || !googleBtnHostRef.current || !window.google?.accounts?.id) return;
      googleBtnHostRef.current.innerHTML = '';

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (!response.credential) {
            setErrorMsg('Google sign-in was cancelled. Please try again.');
            return;
          }
          const result = loginWithGoogleJwt(response.credential);
          if (result.ok) {
            addToast('success', 'Signed in with Google', 'Welcome to Orion Client Dashboard.');
            if (!fromEnquiry) navigate('/portal');
          } else {
            setErrorMsg(result.error || 'Google sign-in failed.');
          }
        },
      });

      window.google.accounts.id.renderButton(googleBtnHostRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: mode === 'register' ? 'signup_with' : 'continue_with',
        width: 340,
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );

    if (existingScript && window.google?.accounts?.id) {
      initGoogleButton();
    } else if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initGoogleButton;
      document.head.appendChild(script);
    } else {
      existingScript.addEventListener('load', initGoogleButton);
      return () => {
        cancelled = true;
        existingScript.removeEventListener('load', initGoogleButton);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [isGoogleConfigured, googleClientId, mode, user, loginWithGoogleJwt, addToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      if (mode === 'admin') {
        if (!adminConfigured) {
          if (password.length < 8) {
            setErrorMsg('Admin password must be at least 8 characters long.');
            return;
          }
          const res = await setupFirstAdmin(fullName || 'Orion Admin', email, password);
          if (!res.ok) {
            setErrorMsg(res.error || 'Could not create initial admin account.');
            return;
          }
          addToast('success', 'Admin Account Created', 'Saved securely to backend DB. Welcome to Orion Control Room!');
          navigate('/admin');
          return;
        }
        const res = await loginAsAdmin(email, password);
        if (!res.ok) {
          setErrorMsg(res.error || 'Admin authentication failed.');
          return;
        }
        addToast('success', 'Admin Verified', 'Signed in to the Orion Admin Dashboard.');
        navigate('/admin');
        return;
      }

      if (mode === 'register') {
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          return;
        }
        const res = await registerWithEmail(fullName, email, password);
        if (!res.ok) {
          setErrorMsg(res.error || 'Could not create account.');
          return;
        }
        addToast('success', 'Account Created', `Welcome to Orion, ${fullName.trim()}!`);
        if (!fromEnquiry) navigate('/portal');
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.ok) {
          setErrorMsg(res.error || 'Invalid credentials.');
          return;
        }
        addToast('success', 'Welcome Back', 'Signed in to your Orion Client Dashboard.');
        if (!fromEnquiry) navigate('/portal');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] focus:ring-2 focus:ring-[#A64B2A]/15 pl-10 pr-4 py-3 text-sm text-[#2B231D] placeholder:text-[#8A7B6D] rounded-xl outline-none transition-all';

  return (
    <section className="py-12 sm:py-20 px-4 sm:px-6 relative">
      <div className="max-w-xl mx-auto">
        {user ? (
          /* ── SIGNED-IN CLIENT WORKSHOP DESK ── */
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="journal-sheet rounded-3xl overflow-hidden shadow-book border-2 border-[#CBBFA9]"
          >
            <div className="h-1.5 w-full bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233]" />

            <div className="p-7 sm:p-10 space-y-6">
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-dashed border-[#D8CCB8]">
                <div className="flex items-center gap-4 min-w-0">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      width={56}
                      height={56}
                      className="w-14 h-14 rounded-full border-2 border-[#C28B37] object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center font-serif font-bold text-xl shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#2F5233] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isAdmin
                          ? 'Verified Admin Session (HttpOnly)'
                          : `Signed in via ${user.provider === 'google' ? 'Google' : 'Email'}`}
                      </span>
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B231D] truncate">
                      {user.name}
                    </h1>
                    <p className="font-mono text-xs text-[#5E5146] truncate">{user.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8] space-y-2">
                <p className="font-serif font-bold text-base text-[#2B231D]">
                  Welcome to Your Orion Desk
                </p>
                <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
                  You&apos;re signed in. Start a guided WhatsApp project brief or browse our fixed INR packages whenever you&apos;re ready.
                </p>
              </div>

              {!isAdmin && (
                <ClientPortalDesk clientEmail={user.email} onNotify={addToast} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="btn-workshop-primary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Open Admin Dashboard</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/portal')}
                    className="btn-workshop-primary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Open Client Dashboard</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => (isAdmin ? navigate('/pricing') : onOpenInquiry(`Client: ${user.name}`))}
                  className="btn-workshop-secondary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isAdmin ? 'View Pricing' : 'New Project Enquiry'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="pt-4 border-t border-dashed border-[#D8CCB8] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8A7B6D]">
                  <ShieldCheck className="w-4 h-4 text-[#2F5233]" />
                  <span>Session active on this browser</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void logout();
                    addToast('info', 'Signed Out', 'You have signed out of Orion.');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F4E5DC] hover:bg-[#EBD3C4] text-[#863A1F] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ── UNIFIED LOGIN & REGISTRATION JOURNAL SHEET ── */
          <div className="journal-sheet rounded-3xl overflow-hidden shadow-book border-2 border-[#CBBFA9]">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233]" />

            <div className="p-6 sm:p-10">
              {fromEnquiry && (
                <div className="mb-6 p-4 rounded-2xl bg-[#F4E5DC] border border-[#A64B2A]/40 flex items-start gap-3 text-left">
                  <MessageCircle className="w-5 h-5 text-[#A64B2A] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-[#2B231D] leading-relaxed">
                    <p className="font-serif font-bold text-sm text-[#863A1F]">
                      Sign in or register to send your enquiry
                    </p>
                    <p className="text-[#5E5146] mt-0.5">
                      Once you&apos;re signed in, your project brief will open right away
                      {enquiryPlan ? ` for ${enquiryPlan}` : ''}.
                    </p>
                  </div>
                </div>
              )}

              {/* Brand Header */}
              <div className="text-center mb-7">
                <div className="w-11 h-11 mx-auto rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center shadow-sm mb-3">
                  {mode === 'admin' ? <Shield className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                </div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#8A7B6D] block mb-1">
                  {mode === 'admin' ? 'Orion • Protected Admin Access' : 'Orion • Member Desk'}
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B231D]">
                  {mode === 'admin'
                    ? 'Admin sign in'
                    : mode === 'login'
                      ? 'Welcome back'
                      : 'Create your account'}
                </h1>
                <p className="font-editorial text-sm text-[#5E5146] mt-1.5">
                  {mode === 'admin'
                    ? 'Server-verified credentials required. Protected with HttpOnly signed sessions & rate limiting.'
                    : mode === 'login'
                      ? 'Sign in with Google or your email to access Orion and send enquiries.'
                      : 'Register in seconds to enquire and save your project briefs.'}
                </p>
              </div>

              {/* Sliding 3-Tab Switcher: Sign In | Register | Admin */}
              <div className="grid grid-cols-3 p-1 rounded-full bg-[#EDE5D5] border border-[#D8CCB8] mb-7 relative">
                {(['login', 'register', 'admin'] as const).map((tab) => {
                  const active = mode === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setMode(tab);
                        setErrorMsg('');
                        setShowGoogleSetupHint(false);
                      }}
                      className={`relative py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer z-10 inline-flex items-center justify-center gap-1.5 ${
                        active ? 'text-[#FBF8F1]' : 'text-[#5E5146] hover:text-[#2B231D]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="auth-mode-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className={`absolute inset-0 rounded-full shadow-sm -z-10 ${
                            tab === 'admin' ? 'bg-[#2B231D]' : 'bg-[#A64B2A]'
                          }`}
                        />
                      )}
                      {tab === 'admin' && <Shield className="w-3.5 h-3.5" />}
                      {tab === 'login' && <LayoutDashboard className="w-3.5 h-3.5" />}
                      <span>
                        {tab === 'login' ? 'Client' : tab === 'register' ? 'Register' : 'Admin'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {mode === 'admin' ? (
                <div className="mb-6 p-3.5 rounded-xl bg-[#F6F1E7] border border-[#2F5233]/35 text-[11px] font-mono text-[#2F5233] space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {adminConfigured
                        ? 'Auto-Backend DB • HttpOnly Cookie • 5-Try Lockout'
                        : 'First-Time Admin Setup — Stored Automatically in Backend DB'}
                    </span>
                  </span>
                  {!adminConfigured && (
                    <p className="text-[#5E5146] font-sans text-xs">
                      No admin account exists yet. Create your master admin email &amp; password below — it hashes with scrypt and locks setup automatically.
                    </p>
                  )}
                </div>
              ) : (
                <>
                  {/* ── GOOGLE SIGN-IN SECTION ── */}
                  <div className="space-y-3 mb-6">
                    {isGoogleConfigured ? (
                      <div className="flex justify-center">
                        <div ref={googleBtnHostRef} className="min-h-[44px]" />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowGoogleSetupHint((v) => !v)}
                        className="w-full py-3 px-4 rounded-xl bg-[#FBF8F1] hover:bg-[#F6F1E7] border border-[#CBBFA9] hover:border-[#A64B2A] text-sm font-semibold text-[#2B231D] flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer"
                      >
                        <GoogleLogo className="w-4 h-4" />
                        <span>
                          {mode === 'login' ? 'Continue with Google' : 'Sign up with Google'}
                        </span>
                      </button>
                    )}

                    {/* Honest Google OAuth Client ID Setup Helper when VITE_GOOGLE_CLIENT_ID is not yet set */}
                    <AnimatePresence>
                      {!isGoogleConfigured && showGoogleSetupHint && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 rounded-xl bg-[#F6F1E7] border border-[#C28B37]/60 text-xs text-[#5E5146] space-y-2.5">
                            <div className="flex items-start gap-2">
                              <Info className="w-4 h-4 text-[#A64B2A] shrink-0 mt-0.5" />
                              <p className="leading-relaxed">
                                <strong className="text-[#2B231D]">Connect your Google Client ID:</strong>{' '}
                                Add <code className="px-1.5 py-0.5 rounded bg-[#EDE5D5] text-[#2B231D]">VITE_GOOGLE_CLIENT_ID</code> in your{' '}
                                <code className="px-1.5 py-0.5 rounded bg-[#EDE5D5] text-[#2B231D]">.env</code> file (or Vercel Environment Variables) to activate live Google Sign-In.
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Divider */}
                  <div className="relative flex items-center justify-center my-6">
                    <div className="w-full border-t border-dashed border-[#D8CCB8]" />
                    <span className="px-3 bg-[#FBF8F1] font-mono text-[11px] uppercase tracking-widest text-[#8A7B6D] shrink-0">
                      or with email
                    </span>
                    <div className="w-full border-t border-dashed border-[#D8CCB8]" />
                  </div>
                </>
              )}

              {/* ── EMAIL + PASSWORD FORM ── */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {(mode === 'register' || (mode === 'admin' && !adminConfigured)) && (
                  <div>
                    <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
                      {mode === 'admin' ? 'Admin Name' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="e.g. Aditi Rao"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8A7B6D] hover:text-[#2B231D] cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div>
                    <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-3 bg-[#F4E5DC] border border-[#A64B2A] rounded-xl flex items-center gap-2 text-xs text-[#863A1F] font-medium">
                    <AlertCircle className="w-4 h-4 text-[#A64B2A] shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-2 ${
                    mode === 'admin'
                      ? 'bg-[#2B231D] hover:bg-[#1E1813] text-[#FBF8F1] transition-colors'
                      : 'btn-workshop-primary'
                  }`}
                >
                  <span>
                    {submitting
                      ? 'Verifying…'
                      : mode === 'admin'
                        ? adminConfigured
                          ? 'Verify & Open Admin Dashboard'
                          : 'Create Admin & Open Dashboard'
                        : mode === 'login'
                          ? 'Sign In & Open Client Dashboard'
                          : 'Create Account & Open Dashboard'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-[#8A7B6D] font-editorial">
                {mode === 'login' ? (
                  <>
                    New to Orion?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('register');
                        setErrorMsg('');
                      }}
                      className="text-[#A64B2A] font-semibold hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setMode('login');
                        setErrorMsg('');
                      }}
                      className="text-[#A64B2A] font-semibold hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
