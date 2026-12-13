import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { resetUnauthorizedGuard, UNAUTHORIZED_EVENT } from './api';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'client':
      return '/client/dashboard';
    case 'lawyer':
      return '/lawyer/dashboard';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function getPostAuthPath(role, fromPathname) {
  const defaultPath = getDashboardPathForRole(role);
  if (!fromPathname || typeof fromPathname !== 'string') {
    return defaultPath;
  }

  if (
    role === 'client' &&
    (fromPathname.startsWith('/client/') || fromPathname.startsWith('/lawyers/'))
  ) {
    return fromPathname;
  }
  if (role === 'lawyer' && fromPathname.startsWith('/lawyer/')) {
    return fromPathname;
  }
  if (role === 'admin' && fromPathname.startsWith('/admin/')) {
    return fromPathname;
  }

  return defaultPath;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const { data } = await api.get('/auth/me');
        if (active && data?.user) {
          resetUnauthorizedGuard();
          setUser(data.user);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post('/auth/login', { email, password });
    resetUnauthorizedGuard();
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password, role }) => {
    const { data } = await api.post('/auth/register', { name, email, password, role });
    resetUnauthorizedGuard();
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session state even if network call fails
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
