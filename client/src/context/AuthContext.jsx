import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session from localStorage on application load
    const storedUser = localStorage.getItem('ecosmart_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Error parsing stored auth user session:', err);
        localStorage.removeItem('ecosmart_user');
      }
    }
    setLoading(false);
  }, []);

  // Login Handler
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('ecosmart_user', JSON.stringify(res.data));
    }
    return res;
  };

  // Register Handler
  const register = async (name, email, password, role = 'citizen') => {
    const res = await api.post('/auth/register', { name, email, password, role });
    if (res.success && res.data) {
      setUser(res.data);
      localStorage.setItem('ecosmart_user', JSON.stringify(res.data));
    }
    return res;
  };

  // Logout Handler
  const logout = () => {
    setUser(null);
    localStorage.removeItem('ecosmart_user');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
