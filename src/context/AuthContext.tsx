import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  picture?: string;
  role: 'client' | 'admin';
  provider: 'google' | 'email' | 'admin';
  createdAt: string;
}

export interface MemberSummary {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAdmin: boolean;
  adminChecking: boolean;
  adminConfigured: boolean;
  googleClientId: string;
  isGoogleConfigured: boolean;
  registeredMembers: MemberSummary[];
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogleJwt: (credential: string) => { ok: boolean; error?: string };
  loginAsAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  setupFirstAdmin: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  refreshAdminSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const SESSION_KEY = 'orion_auth_session_v1';
const ACCOUNTS_KEY = 'orion_local_accounts_v1';
const ADMIN_AUTH_ENDPOINT = '/api/admin-auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`orion_salt_2026:${password}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(unescape(encodeURIComponent(password)));
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function readStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function toMemberSummaries(accounts: StoredAccount[]): MemberSummary[] {
  return accounts.map(({ id, name, email, createdAt }) => ({
    id,
    name,
    email,
    createdAt,
  }));
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';
  const isGoogleConfigured = googleClientId.length > 10;

  // Client session only (never trusts localStorage for admin role)
  const [clientUser, setClientUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as Partial<AuthUser>;
      if (
        !parsed.email ||
        !parsed.name ||
        parsed.role === 'admin' ||
        parsed.id === 'demo_google_user' ||
        parsed.email === 'guest@orion.dev'
      ) {
        return null;
      }
      return {
        id: parsed.id || 'client',
        name: parsed.name,
        email: parsed.email,
        picture: parsed.picture,
        role: 'client',
        provider: parsed.provider === 'google' ? 'google' : 'email',
        createdAt: parsed.createdAt || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  });

  // Server-verified admin session (sourced strictly from HttpOnly cookie via Backend API)
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [adminChecking, setAdminChecking] = useState<boolean>(true);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [registeredMembers, setRegisteredMembers] = useState<MemberSummary[]>(() =>
    toMemberSummaries(readStoredAccounts())
  );

  useEffect(() => {
    try {
      if (clientUser) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(clientUser));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [clientUser]);

  const refreshAdminSession = useCallback(async (): Promise<boolean> => {
    setAdminChecking(true);
    try {
      const res = await fetch(ADMIN_AUTH_ENDPOINT, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        setAdminUser(null);
        return false;
      }
      const data = (await res.json()) as {
        authenticated?: boolean;
        configured?: boolean;
        admin?: AuthUser;
      };
      if (typeof data.configured === 'boolean') {
        setAdminConfigured(data.configured);
      }
      if (data.authenticated && data.admin && data.admin.role === 'admin') {
        setAdminUser(data.admin);
        return true;
      }
      setAdminUser(null);
      return false;
    } catch {
      setAdminUser(null);
      return false;
    } finally {
      setAdminChecking(false);
    }
  }, []);

  useEffect(() => {
    void refreshAdminSession();
    // Also verify existing HttpOnly client session cookie
    void fetch('/api/client-auth', { credentials: 'include', headers: { Accept: 'application/json' } })
      .then((res) => (res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null))
      .then((data: { authenticated?: boolean; client?: AuthUser } | null) => {
        if (data?.authenticated && data.client) {
          setClientUser(data.client);
        }
      })
      .catch(() => {});
  }, [refreshAdminSession]);

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters long.' };
    }

    // Try backend client-auth first (creates real server-side HttpOnly client session)
    try {
      const res = await fetch('/api/client-auth', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'register', name: cleanName, email: cleanEmail, password }),
      });
      if (res.headers.get('content-type')?.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string; client?: AuthUser };
        if (res.ok && data.ok && data.client) {
          setClientUser(data.client);
          return { ok: true };
        }
        if (res.status === 409 || res.status === 400) {
          return { ok: false, error: data.error || 'Registration failed.' };
        }
      }
    } catch {
      // Fallback to local storage when offline
    }

    const accounts = readStoredAccounts();
    if (accounts.some((acc) => acc.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Please sign in.' };
    }

    const passwordHash = await hashPassword(password);
    const newAccount: StoredAccount = {
      id: `user_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    const updated = [...accounts, newAccount];
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
      setRegisteredMembers(toMemberSummaries(updated));
    } catch {
      return { ok: false, error: 'Browser storage is blocked. Please allow site storage.' };
    }

    setClientUser({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: 'client',
      provider: 'email',
      createdAt: newAccount.createdAt,
    });

    return { ok: true };
  };

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both your email and password.' };
    }

    // Try backend client-auth first (supports admin-invited client accounts + HttpOnly cookie)
    try {
      const res = await fetch('/api/client-auth', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'login', email: cleanEmail, password }),
      });
      if (res.headers.get('content-type')?.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string; client?: AuthUser };
        if (res.ok && data.ok && data.client) {
          setClientUser(data.client);
          return { ok: true };
        }
      }
    } catch {
      // Fallback to local storage when offline
    }

    const accounts = readStoredAccounts();
    const match = accounts.find((acc) => acc.email === cleanEmail);
    if (!match) {
      return { ok: false, error: 'No account found with that email. Try creating an account first.' };
    }

    const hash = await hashPassword(password);
    if (hash !== match.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    setClientUser({
      id: match.id,
      name: match.name,
      email: match.email,
      role: 'client',
      provider: 'email',
      createdAt: match.createdAt,
    });

    return { ok: true };
  };

  const loginWithGoogleJwt = (credential: string): { ok: boolean; error?: string } => {
    const payload = decodeJwtPayload(credential);
    if (!payload || typeof payload.email !== 'string') {
      return { ok: false, error: 'Could not read Google sign-in token. Please try again.' };
    }

    setClientUser({
      id: String(payload.sub || `google_${Date.now()}`),
      name: String(payload.name || payload.email.split('@')[0]),
      email: payload.email,
      picture: typeof payload.picture === 'string' ? payload.picture : undefined,
      role: 'client',
      provider: 'google',
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  };

  const loginAsAdmin = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Please enter both admin email and password.' };
    }

    try {
      const res = await fetch(ADMIN_AUTH_ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return {
          ok: false,
          error:
            'Local backend DB server is not running. Start it with "npm run server" (and run "npm run create-admin" once to create your admin login).',
        };
      }

      const data = (await res.json()) as {
        ok?: boolean;
        needsSetup?: boolean;
        error?: string;
        admin?: AuthUser;
      };
      if (data.needsSetup) {
        setAdminConfigured(false);
      }
      if (!res.ok || !data.ok || !data.admin) {
        return { ok: false, error: data.error || 'Admin authentication failed.' };
      }

      setAdminConfigured(true);
      setAdminUser(data.admin);
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Could not reach the backend auth API.',
      };
    }
  };

  const setupFirstAdmin = async (
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin-setup', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: name.trim() || 'Orion Admin', email: email.trim().toLowerCase(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; admin?: AuthUser };
      if (!res.ok || !data.ok || !data.admin) {
        return { ok: false, error: data.error || 'Could not create admin account.' };
      }
      setAdminConfigured(true);
      setAdminUser(data.admin);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not reach the backend setup API.' };
    }
  };

  const logout = async () => {
    const w = window as unknown as {
      google?: { accounts?: { id?: { disableAutoSelect?: () => void } } };
    };
    w.google?.accounts?.id?.disableAutoSelect?.();

    if (adminUser) {
      try {
        await fetch(ADMIN_AUTH_ENDPOINT, {
          method: 'DELETE',
          credentials: 'include',
        });
      } catch {
        // Best-effort server cookie clear
      }
      setAdminUser(null);
    }

    if (clientUser) {
      try {
        await fetch('/api/client-auth', {
          method: 'DELETE',
          credentials: 'include',
        });
      } catch {
        // Best-effort cookie clear
      }
    }

    setClientUser(null);
  };

  const user = adminUser || clientUser;
  const isAdmin = Boolean(adminUser && adminUser.role === 'admin');

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        adminChecking,
        adminConfigured,
        googleClientId,
        isGoogleConfigured,
        registeredMembers,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogleJwt,
        loginAsAdmin,
        setupFirstAdmin,
        refreshAdminSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
