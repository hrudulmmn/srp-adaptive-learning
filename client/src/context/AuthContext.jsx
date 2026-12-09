import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('stepwise_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => localStorage.removeItem('stepwise_token'))
      .finally(() => setLoading(false));
  }, []);

  const finishAuth = ({ token, user: nextUser }) => {
    localStorage.setItem('stepwise_token', token);
    setUser(nextUser);
    return nextUser;
  };

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return finishAuth(data);
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return finishAuth(data);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('stepwise_token');
    setUser(null);
  }, []);

  const applySession = useCallback((data) => finishAuth(data), []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, applySession }),
    [user, loading, login, register, logout, applySession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
