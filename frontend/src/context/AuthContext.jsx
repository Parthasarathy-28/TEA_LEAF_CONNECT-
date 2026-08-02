import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('tealeaf_token');
      if (token) {
        try {
          const res = await api.getMe();
          setUser(res.user);
        } catch (err) {
          console.warn('Session expired or invalid token:', err.message);
          localStorage.removeItem('tealeaf_token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    localStorage.setItem('tealeaf_token', res.token);
    setUser(res.user);
    return res;
  };

  const register = async (userData) => {
    const res = await api.register(userData);
    localStorage.setItem('tealeaf_token', res.token);
    setUser(res.user);
    return res;
  };

  const logout = () => {
    localStorage.removeItem('tealeaf_token');
    setUser(null);
  };

  // Quick role switcher for demo testing
  const switchDemoRole = async (role) => {
    let email = 'farmer@tealeaf.com';
    if (role === 'buyer') email = 'buyer@tealeaf.com';
    if (role === 'admin') email = 'admin@tealeaf.com';
    
    try {
      await login(email, 'password123');
    } catch (err) {
      console.error('Failed to switch demo role:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, switchDemoRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
