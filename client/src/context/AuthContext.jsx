import React, { createContext, useContext, useMemo, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('shortly_token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('shortly_user'));
    } catch {
      return null;
    }
  });

  const login = async (email, password) => {
    const result = await authAPI.login(email, password);
    sessionStorage.setItem('shortly_token', result.token);
    sessionStorage.setItem('shortly_user', JSON.stringify(result));
    setToken(result.token);
    setUser(result);
    return result;
  };

  const register = async (name, email, password) => authAPI.register(name, email, password);

  const logout = () => {
    sessionStorage.removeItem('shortly_token');
    sessionStorage.removeItem('shortly_user');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, login, register, logout }), [token, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
