import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // base64 image or empty string
  plan: string;
  createdAt: string;
}

// Stored account = user profile + password (demo only, stored in localStorage)
interface StoredAccount extends User {
  password: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'email' | 'avatar'>>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCOUNTS_KEY = 'accounts';
const CURRENT_USER_KEY = 'currentUser';

function getAccounts(): StoredAccount[] {
  const saved = localStorage.getItem(ACCOUNTS_KEY);
  if (!saved) return [];
  try { return JSON.parse(saved); } catch { return []; }
}

function saveAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (!saved) return null;
    try { return JSON.parse(saved); } catch { return null; }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [user]);

  const signup = useCallback((name: string, email: string, password: string) => {
    const accounts = getAccounts();
    const exists = accounts.some(a => a.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const newAccount: StoredAccount = {
      id: Date.now().toString(),
      name,
      email,
      password,
      avatar: '',
      plan: 'Free Plan',
      createdAt: new Date().toISOString(),
    };
    saveAccounts([...accounts, newAccount]);
    const { password: _pw, ...publicUser } = newAccount;
    void _pw;
    setUser(publicUser);
    return { success: true };
  }, []);

  const login = useCallback((email: string, password: string) => {
    const accounts = getAccounts();
    const account = accounts.find(a => a.email.toLowerCase() === email.toLowerCase());
    if (!account) {
      return { success: false, error: 'No account found with this email.' };
    }
    if (account.password !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }
    const { password: _pw, ...publicUser } = account;
    void _pw;
    setUser(publicUser);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates: Partial<Pick<User, 'name' | 'email' | 'avatar'>>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      // also update the stored account record
      const accounts = getAccounts();
      const next = accounts.map(a =>
        a.id === prev.id ? { ...a, ...updates } : a
      );
      saveAccounts(next);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      signup,
      logout,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

// Helper to generate initials from a name
export function getInitials(name: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
