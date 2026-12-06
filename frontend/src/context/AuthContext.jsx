import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStoredToken, setStoredToken } from '../services/api';
import {
  fetchCurrentAdmin,
  loginAdmin,
  logoutAdmin,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const data = await fetchCurrentAdmin();
        if (isMounted) {
          setAdmin(data.admin);
        }
      } catch {
        setStoredToken(null);
        if (isMounted) {
          setAdmin(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      isMounted = false;
    };
  }, []);

  async function login(credentials) {
    const data = await loginAdmin(credentials);
    setStoredToken(data.token);
    setAdmin(data.admin);
    return data;
  }

  async function logout() {
    try {
      if (getStoredToken()) {
        await logoutAdmin();
      }
    } catch {
      // Clear local session even if token already expired server-side
    } finally {
      setStoredToken(null);
      setAdmin(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
