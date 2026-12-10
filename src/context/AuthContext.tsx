import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AuthUser {
  id: string;
  clientId?: string;
  name: string;
  email: string;
  role: 'member' | 'client' | 'admin';
  provider: 'email' | 'client-code' | 'admin';
  clientCode?: string;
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
  isClient: boolean;
  adminChecking: boolean;
  clientChecking: boolean;
  adminConfigured: boolean;
  registeredMembers: MemberSummary[];
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  loginWithClientCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  loginAsAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  setupFirstAdmin: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  refreshAdminSession: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const MEMBER_SESSION_KEY = 'orion_member_session_v1';
const ACCOUNTS_KEY = 'orion_local_accounts_v1';
const CLIENT_CODES_MIRROR_KEY = 'orion_client_codes_v1';
const ADMIN_AUTH_ENDPOINT = '/api/admin-auth';
const CLIENT_AUTH_ENDPOINT = '/api/client-auth';
const MEMBER_AUTH_ENDPOINT = '/api/member-auth';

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
  // Normal website member session (enquiries & quotes only — never grants Client Portal or Admin access)
  const [memberUser, setMemberUser] = useState<AuthUser | null>(() => {
    try {
      // Clean up legacy key if present
      localStorage.removeItem('orion_auth_session_v1');
      const saved = localStorage.getItem(MEMBER_SESSION_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved) as Partial<AuthUser>;
      if (!parsed.email || !parsed.name || parsed.email === 'guest@orion.dev') {
        return null;
      }
      return {
        id: parsed.id || 'member',
        name: parsed.name,
        email: parsed.email,
        role: 'member',
        provider: 'email',
        createdAt: parsed.createdAt || new Date().toISOString(),
      };
    } catch {
      return null;
    }
  });

  // Server-verified Client Portal session (strictly from HttpOnly cookie via Client Access Code)
  const [clientUser, setClientUser] = useState<AuthUser | null>(null);
  const [clientChecking, setClientChecking] = useState<boolean>(true);

  // Server-verified Admin session (strictly from HttpOnly cookie)
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [adminChecking, setAdminChecking] = useState<boolean>(true);
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [registeredMembers, setRegisteredMembers] = useState<MemberSummary[]>(() =>
    toMemberSummaries(readStoredAccounts())
  );

  useEffect(() => {
    try {
      if (memberUser) {
        localStorage.setItem(MEMBER_SESSION_KEY, JSON.stringify(memberUser));
      } else {
        localStorage.removeItem(MEMBER_SESSION_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [memberUser]);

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

    // Verify existing HttpOnly Client Code session cookie
    setClientChecking(true);
    void fetch(CLIENT_AUTH_ENDPOINT, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then((res) =>
        res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null
      )
      .then((data: { authenticated?: boolean; client?: AuthUser } | null) => {
        if (data?.authenticated && data.client && data.client.role === 'client') {
          setClientUser(data.client);
        } else {
          setClientUser(null);
        }
      })
      .catch(() => {
        setClientUser(null);
      })
      .finally(() => {
        setClientChecking(false);
      });

    // Verify existing HttpOnly Member session cookie
    void fetch(MEMBER_AUTH_ENDPOINT, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
      .then((res) =>
        res.ok && res.headers.get('content-type')?.includes('application/json') ? res.json() : null
      )
      .then((data: { authenticated?: boolean; member?: AuthUser } | null) => {
        if (data?.authenticated && data.member && data.member.role === 'member') {
          setMemberUser(data.member);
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

    try {
      const res = await fetch(MEMBER_AUTH_ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'register', name: cleanName, email: cleanEmail, password }),
      });
      if (res.headers.get('content-type')?.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string; member?: AuthUser };
        if (res.ok && data.ok && data.member) {
          // Also save locally so member login works seamlessly even without a persistent backend DB
          const accounts = readStoredAccounts();
          if (!accounts.some((acc) => acc.email === cleanEmail)) {
            const passwordHash = await hashPassword(password);
            const updated = [
              ...accounts,
              {
                id: data.member.id,
                name: cleanName,
                email: cleanEmail,
                passwordHash,
                createdAt: data.member.createdAt,
              },
            ];
            try {
              localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated));
              setRegisteredMembers(toMemberSummaries(updated));
            } catch {
              // Ignore storage quota errors
            }
          }
          setClientUser(null);
          setMemberUser(data.member);
          return { ok: true };
        }
        if (res.status === 409 || res.status === 400 || res.status === 429) {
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

    setClientUser(null);
    setMemberUser({
      id: newAccount.id,
      name: newAccount.name,
      email: newAccount.email,
      role: 'member',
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

    try {
      const res = await fetch(MEMBER_AUTH_ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ action: 'login', email: cleanEmail, password }),
      });
      if (res.headers.get('content-type')?.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string; member?: AuthUser };
        if (res.ok && data.ok && data.member) {
          setClientUser(null);
          setMemberUser(data.member);
          return { ok: true };
        }
        if (res.status === 429) {
          return { ok: false, error: data.error || 'Too many attempts. Please wait.' };
        }
      }
    } catch {
      // Fallback to local storage when offline
    }

    const accounts = readStoredAccounts();
    const match = accounts.find((acc) => acc.email === cleanEmail);
    if (!match) {
      return {
        ok: false,
        error: 'Invalid email or password. If you do not have an account yet, create one below.',
      };
    }

    const hash = await hashPassword(password);
    if (hash !== match.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    setClientUser(null);
    setMemberUser({
      id: match.id,
      name: match.name,
      email: match.email,
      role: 'member',
      provider: 'email',
      createdAt: match.createdAt,
    });

    return { ok: true };
  };

  const loginWithClientCode = async (code: string): Promise<{ ok: boolean; error?: string }> => {
    const normalized = code.trim().toUpperCase().replace(/\s+/g, '');
    if (normalized.length < 4) {
      return { ok: false, error: 'Please enter the Client Access Code shared with you on WhatsApp.' };
    }

    try {
      const res = await fetch(CLIENT_AUTH_ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ code: normalized }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as { ok?: boolean; error?: string; client?: AuthUser };
        if (res.ok && data.ok && data.client) {
          setMemberUser(null);
          setClientUser(data.client);
          return { ok: true };
        }
        if (res.status === 403 || res.status === 429) {
          return { ok: false, error: data.error || 'Client Code access denied.' };
        }
      }
    } catch {
      // Fallback to local mirror if backend DB is unavailable
    }

    try {
      const raw = localStorage.getItem(CLIENT_CODES_MIRROR_KEY);
      if (raw) {
        const savedCodes = JSON.parse(raw) as Array<{
          id: string;
          code: string;
          clientId: string;
          clientName: string;
          clientEmail?: string;
          active?: boolean;
          createdAt?: string;
        }>;
        const match = savedCodes.find(
          (c) => c.code.trim().toUpperCase().replace(/\s+/g, '') === normalized
        );
        if (match) {
          if (match.active === false) {
            return {
              ok: false,
              error: 'This Client Access Code is currently inactive. Please contact Orion on WhatsApp.',
            };
          }
          setMemberUser(null);
          setClientUser({
            id: match.id,
            clientId: match.clientId,
            name: match.clientName || 'Client',
            email: match.clientEmail || '',
            role: 'client',
            provider: 'client-code',
            clientCode: match.code,
            createdAt: match.createdAt || new Date().toISOString(),
          });
          return { ok: true };
        }
      }
    } catch {
      // Ignore storage read errors
    }

    return {
      ok: false,
      error: 'Invalid Client Access Code. Please enter the exact code shared with you on WhatsApp.',
    };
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
        body: JSON.stringify({
          name: name.trim() || 'Orion Admin',
          email: email.trim().toLowerCase(),
          password,
        }),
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
        await fetch(CLIENT_AUTH_ENDPOINT, {
          method: 'DELETE',
          credentials: 'include',
        });
      } catch {
        // Best-effort cookie clear
      }
      setClientUser(null);
    }

    if (memberUser) {
      try {
        await fetch(MEMBER_AUTH_ENDPOINT, {
          method: 'DELETE',
          credentials: 'include',
        });
      } catch {
        // Best-effort cookie clear
      }
      setMemberUser(null);
    }
  };

  const user = adminUser || clientUser || memberUser;
  const isAdmin = Boolean(adminUser && adminUser.role === 'admin');
  const isClient = Boolean(!isAdmin && clientUser && clientUser.role === 'client');

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isClient,
        adminChecking,
        clientChecking,
        adminConfigured,
        registeredMembers,
        loginWithEmail,
        registerWithEmail,
        loginWithClientCode,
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
