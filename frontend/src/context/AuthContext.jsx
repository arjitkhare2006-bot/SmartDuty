import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('smartduty_token') || sessionStorage.getItem('smartduty_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('smartduty_token');
        sessionStorage.removeItem('smartduty_token');
      })
      .finally(() => setLoading(false));
  }, []);

  async function establishSession(request, remember = true) {
    const { data } = await request;
    localStorage.removeItem('smartduty_token');
    sessionStorage.removeItem('smartduty_token');
    (remember ? localStorage : sessionStorage).setItem('smartduty_token', data.token);
    setUser(data.user);
    return data.user;
  }

  async function updateProfile(payload) {
    const { data } = await api.put('/auth/me', payload);
    setUser(data.user);
    return data.user;
  }

  const value = useMemo(() => ({
    user,
    loading,
    updateProfile,
    login: (email, password, role, remember = true) => establishSession(
      api.post(role === 'admin' ? '/auth/admin/login' : '/auth/login', { email, password }),
      remember
    ),
    register: (payload, role) => establishSession(
      api.post(role === 'admin' ? '/auth/admin/register' : '/auth/register', payload)
    ),
    logout() {
      localStorage.removeItem('smartduty_token');
      sessionStorage.removeItem('smartduty_token');
      setUser(null);
    }
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
