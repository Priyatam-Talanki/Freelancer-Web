import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  UserPlus,
  LogOut,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Shield,
  LayoutDashboard,
  KeyRound,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePlatform } from '../context/PlatformContext';
import { ClientPortalDesk } from '../components/client/ClientPortalDesk';

export interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'client' | 'admin';
  onOpenInquiry: (plan?: string) => void;
}

type AuthMode = 'login' | 'register' | 'client' | 'admin';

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
    isClient,
    adminConfigured,
    loginWithEmail,
    registerWithEmail,
    loginWithClientCode,
    loginAsAdmin,
    setupFirstAdmin,
    logout,
  } = useAuth();

  const searchTab = new URLSearchParams(location.search).get('tab');
  const resolvedInitialMode: AuthMode =
    searchTab === 'admin'
      ? 'admin'
      : searchTab === 'client'
        ? 'client'
        : searchTab === 'register'
          ? 'register'
          : initialMode;

  const [mode, setMode] = useState<AuthMode>(resolvedInitialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [clientCode, setClientCode] = useState('');
  const [memberUpgradeCode, setMemberUpgradeCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(resolvedInitialMode);
    setErrorMsg('');
  }, [resolvedInitialMode]);

  const handleSelectMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg('');
  };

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
          addToast(
            'success',
            'Admin Account Created',
            'Saved securely to backend DB. Welcome to Orion Control Room!'
          );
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

      if (mode === 'client') {
        const res = await loginWithClientCode(clientCode);
        if (!res.ok) {
          setErrorMsg(res.error || 'Invalid Client Access Code.');
          return;
        }
        addToast('success', 'Client Code Verified', 'Welcome to your Orion Client Dashboard.');
        navigate('/portal');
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
        if (fromEnquiry) {
          navigate('/');
        }
        return;
      }

      // Normal Member Login
      const res = await loginWithEmail(email, password);
      if (!res.ok) {
        setErrorMsg(res.error || 'Invalid credentials.');
        return;
      }
      addToast('success', 'Signed In', 'Welcome back to Orion.');
      if (fromEnquiry) {
        navigate('/');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMemberCodeUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await loginWithClientCode(memberUpgradeCode);
      if (!res.ok) {
        setErrorMsg(res.error || 'Invalid Client Access Code.');
        return;
      }
      setMemberUpgradeCode('');
      addToast('success', 'Client Code Verified', 'Opening your Orion Client Dashboard.');
      navigate('/portal');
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
          /* ── SIGNED-IN ACCOUNT / PORTAL CARD ── */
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
                  <div className="w-14 h-14 rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center font-serif font-bold text-xl shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#2F5233] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isAdmin
                          ? 'Admin Account'
                          : isClient
                            ? 'Client Portal'
                            : 'Member Account'}
                      </span>
                    </span>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B231D] truncate">
                      {user.name}
                    </h1>
                    {user.email ? (
                      <p className="font-mono text-xs text-[#5E5146] truncate">{user.email}</p>
                    ) : user.clientCode ? (
                      <p className="font-mono text-xs text-[#5E5146] truncate">
                        Code: {user.clientCode}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8] space-y-2">
                <p className="font-serif font-bold text-base text-[#2B231D]">
                  {isAdmin
                    ? 'Orion Control Room Ready'
                    : isClient
                      ? 'Your Client Portal Is Unlocked'
                      : 'Welcome to Orion'}
                </p>
                <p className="font-editorial text-sm text-[#5E5146] leading-relaxed">
                  {isAdmin
                    ? 'Manage projects, stages, milestones, invoices, payment verification, and Client Access Codes.'
                    : isClient
                      ? 'Track your live project journey, review milestones, download documents, and manage UPI payments.'
                      : 'You are signed in as a website member. Send a guided project enquiry or browse our fixed INR packages anytime.'}
                </p>
              </div>

              {isClient && user.email && (
                <ClientPortalDesk clientEmail={user.email} onNotify={addToast} />
              )}

              {/* Quick Actions */}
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
                ) : isClient ? (
                  <button
                    type="button"
                    onClick={() => navigate('/portal')}
                    className="btn-workshop-primary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Open Client Dashboard</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenInquiry(`Member: ${user.name}`)}
                    className="btn-workshop-primary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Start Project Enquiry</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    isAdmin
                      ? navigate('/pricing')
                      : isClient
                        ? onOpenInquiry(`Client: ${user.name}`)
                        : navigate('/pricing')
                  }
                  className="btn-workshop-secondary py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{isClient ? 'New Project Enquiry' : 'Explore Packages & Pricing'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Normal Member -> Client Code Unlock Slot */}
              {!isAdmin && !isClient && (
                <form
                  onSubmit={handleMemberCodeUnlock}
                  className="p-5 rounded-2xl bg-[#FBF8F1] border border-[#CBBFA9] space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-[#A64B2A]" />
                    <p className="font-serif font-bold text-sm text-[#2B231D]">
                      Confirmed a deal on WhatsApp? Enter your Client Code
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <KeyRound className="w-4 h-4 text-[#8A7B6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. ORN-8K4P-9X2M"
                        value={memberUpgradeCode}
                        onChange={(e) => setMemberUpgradeCode(e.target.value.toUpperCase())}
                        className={`${inputClass} font-mono tracking-wider uppercase py-2.5`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <span>{submitting ? 'Verifying…' : 'Open Client Portal'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {errorMsg && (
                    <div className="p-2.5 bg-[#F4E5DC] border border-[#A64B2A] rounded-xl flex items-center gap-2 text-xs text-[#863A1F] font-medium">
                      <AlertCircle className="w-4 h-4 text-[#A64B2A] shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </form>
              )}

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
          /* ── SEPARATE LOGIN: NORMAL LOGIN | CLIENT CODE PORTAL | ADMIN ── */
          <div className="journal-sheet rounded-3xl overflow-hidden shadow-book border-2 border-[#CBBFA9]">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#A64B2A] via-[#C28B37] to-[#2F5233]" />

            <div className="p-6 sm:p-10">
              {fromEnquiry && (
                <div className="mb-6 p-4 rounded-2xl bg-[#F4E5DC] border border-[#A64B2A]/40 flex items-start gap-3 text-left">
                  <MessageCircle className="w-5 h-5 text-[#A64B2A] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-[#2B231D] leading-relaxed">
                    <p className="font-serif font-bold text-sm text-[#863A1F]">
                      Sign in or create an account to send your enquiry
                    </p>
                    <p className="text-[#5E5146] mt-0.5">
                      Once signed in, your project brief will open right away
                      {enquiryPlan ? ` for ${enquiryPlan}` : ''}.
                    </p>
                  </div>
                </div>
              )}

              {/* Brand Header */}
              <div className="text-center mb-7">
                <div className="w-11 h-11 mx-auto rounded-full bg-[#A64B2A] text-[#FBF8F1] flex items-center justify-center shadow-sm mb-3">
                  {mode === 'admin' ? (
                    <Shield className="w-5 h-5" />
                  ) : mode === 'client' ? (
                    <KeyRound className="w-5 h-5" />
                  ) : (
                    <BookOpen className="w-5 h-5" />
                  )}
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2B231D]">
                  {mode === 'admin'
                    ? 'Admin sign in'
                    : mode === 'client'
                      ? 'Client Portal login'
                      : mode === 'register'
                        ? 'Create your account'
                        : 'Welcome back'}
                </h1>
                <p className="font-editorial text-sm text-[#5E5146] mt-1.5">
                  {mode === 'admin'
                    ? 'Sign in with your administrator credentials.'
                    : mode === 'client'
                      ? 'Enter the Client Access Code shared with you on WhatsApp after confirming your deal.'
                      : mode === 'register'
                        ? 'Create an Orion account to submit project enquiries and custom quotes.'
                        : 'Sign in with your email and password to send project enquiries.'}
                </p>
              </div>

              {/* 4-Tab Switcher: Login | Register | Client Code | Admin (Responsive 2x2 on mobile, 4-col on sm+, zero pill overlap) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1.5 rounded-2xl sm:rounded-full bg-[#EDE5D5] border border-[#D8CCB8] mb-7">
                {(
                  [
                    { id: 'login', label: 'Login', icon: User, activeBg: 'bg-[#A64B2A]' },
                    { id: 'register', label: 'Register', icon: UserPlus, activeBg: 'bg-[#A64B2A]' },
                    { id: 'client', label: 'Client Code', icon: KeyRound, activeBg: 'bg-[#2F5233]' },
                    { id: 'admin', label: 'Admin', icon: Shield, activeBg: 'bg-[#2B231D]' },
                  ] as const
                ).map((tab) => {
                  const active = mode === tab.id;
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectMode(tab.id)}
                      className={`py-2.5 px-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        active
                          ? `${tab.activeBg} text-[#FBF8F1] shadow-sm`
                          : 'text-[#5E5146] hover:text-[#2B231D] hover:bg-white/40'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                >
                  {mode === 'admin' && !adminConfigured && (
                    <div className="mb-6 p-3.5 rounded-xl bg-[#F6F1E7] border border-[#2F5233]/35 text-xs text-[#5E5146]">
                      No admin account exists yet. Create your master admin email &amp; password below.
                    </div>
                  )}

                  {mode === 'client' && (
                    <div className="mb-6 p-4 rounded-2xl bg-[#F6F1E7] border border-[#2F5233]/35 text-xs text-[#5E5146] leading-relaxed">
                      <p className="font-serif font-bold text-sm text-[#2B231D] mb-0.5">
                        Dedicated WhatsApp Deal Access
                      </p>
                      <p>
                        Once your project deal is finalized with Orion on WhatsApp, you receive a personal
                        Client Access Code. Enter that code below to open your live Client Dashboard.
                      </p>
                    </div>
                  )}

                  {/* ── AUTHENTICATION FORM ── */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'client' ? (
                  <div>
                    <label className="text-xs font-mono font-bold text-[#5E5146] uppercase tracking-wider block mb-1.5">
                      Client Access Code
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#2F5233] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="e.g. ORN-8K4P-9X2M"
                        value={clientCode}
                        onChange={(e) => setClientCode(e.target.value.toUpperCase())}
                        className="w-full bg-[#FBF8F1] border-2 border-[#CBBFA9] focus:border-[#2F5233] focus:ring-2 focus:ring-[#2F5233]/15 pl-10 pr-4 py-3.5 text-base font-mono font-bold tracking-widest uppercase text-[#2B231D] placeholder:text-[#8A7B6D] placeholder:font-normal placeholder:tracking-normal rounded-xl outline-none transition-all"
                      />
                    </div>
                  </div>
                ) : (
                  <>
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
                  </>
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
                  className={`w-full py-3.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-2 transition-colors ${
                    mode === 'admin'
                      ? 'bg-[#2B231D] hover:bg-[#1E1813] text-[#FBF8F1]'
                      : mode === 'client'
                        ? 'bg-[#2F5233] hover:bg-[#244027] text-[#FBF8F1]'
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
                        : mode === 'client'
                          ? 'Unlock Client Dashboard'
                          : mode === 'register'
                            ? 'Create Account'
                            : 'Sign In'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Footer Switcher */}
              <div className="mt-6 text-center text-xs text-[#8A7B6D] font-editorial space-y-2">
                {mode === 'login' && (
                  <p>
                    New to Orion?{' '}
                    <button
                      type="button"
                      onClick={() => handleSelectMode('register')}
                      className="text-[#A64B2A] font-semibold hover:underline cursor-pointer"
                    >
                      Create an account
                    </button>
                  </p>
                )}
                {mode === 'register' && (
                  <p>
                    Already have a normal account?{' '}
                    <button
                      type="button"
                      onClick={() => handleSelectMode('login')}
                      className="text-[#A64B2A] font-semibold hover:underline cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                )}
                {mode === 'client' && (
                  <p>
                    Don&apos;t have a Client Access Code yet?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="text-[#2F5233] font-semibold hover:underline cursor-pointer"
                    >
                      Start a project conversation on WhatsApp
                    </button>
                  </p>
                )}
              </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
