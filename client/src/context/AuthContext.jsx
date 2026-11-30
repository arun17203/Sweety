import { createContext, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../api/authApi.js';
import { getStoredToken, setStoredToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const token = getStoredToken();
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await fetchCurrentUser();
        if (active) {
          setUser(res.data.user);
        }
      } catch {
        setStoredToken(null);
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUser();
    return () => {
      active = false;
    };
  }, []);

  async function register(formData) {
    const res = await registerAccount(formData);
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function login(formData) {
    const res = await loginAccount(formData);
    setStoredToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function logout() {
    try {
      await logoutAccount();
    } catch {
      // Clear local session even if server call fails.
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return context;
}
