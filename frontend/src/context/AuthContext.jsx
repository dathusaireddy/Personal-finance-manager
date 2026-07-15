import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync state with local storage on startup
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      // Optionally verify token with backend
      checkTokenValidity();
    } else {
      setLoading(false);
    }
  }, []);

  const checkTokenValidity = async () => {
    try {
      const response = await api.get('/api/auth/me');
      if (response.data.success) {
        // Token is valid, update local state from DB in case budget changed
        const currentStored = JSON.parse(localStorage.getItem('user'));
        const updated = { ...currentStored, ...response.data };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
      }
    } catch (err) {
      console.warn('Session expired or invalid token');
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Login handler
  const login = async (email, password) => {
    setError(null);
    try {
      const response = await api.post('/api/auth/login', { email, password });
      if (response.data.success) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
        return true;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      return false;
    }
  };

  // Register handler
  const register = async (username, email, password) => {
    setError(null);
    try {
      const response = await api.post('/api/auth/register', { username, email, password });
      if (response.data.success) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
        return true;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try a different username/email.');
      return false;
    }
  };

  // Logout handler
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  // Update budget configuration
  const updateBudget = async (newBudget) => {
    try {
      const response = await api.put('/api/auth/profile', { monthlyBudget: Number(newBudget) });
      if (response.data.success) {
        const updated = { ...user, monthlyBudget: response.data.monthlyBudget };
        setUser(updated);
        localStorage.setItem('user', JSON.stringify(updated));
        return true;
      }
    } catch (err) {
      console.error('Failed to update budget:', err);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateBudget,
        setError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
