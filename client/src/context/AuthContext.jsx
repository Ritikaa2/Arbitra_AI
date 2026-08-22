import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('vocalpersona_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          const res = await api.getMe();
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (e) {
          console.error('Failed to load authenticated user profile', e);
        }
      }
      setLoading(false);
    }
    loadUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    if (res.success) {
      localStorage.setItem('vocalpersona_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const googleLogin = async (googlePayload = {}) => {
    const res = await api.googleLogin(googlePayload);
    if (res.success) {
      localStorage.setItem('vocalpersona_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const appleLogin = async (applePayload = {}) => {
    const res = await api.appleLogin(applePayload);
    if (res.success) {
      localStorage.setItem('vocalpersona_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password) => {
    const res = await api.register(name, email, password);
    if (res.success) {
      localStorage.setItem('vocalpersona_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const guestLogin = async () => {
    const res = await api.guestLogin();
    if (res.success) {
      localStorage.setItem('vocalpersona_token', res.token);
      setToken(res.token);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    localStorage.removeItem('vocalpersona_token');
    setToken(null);
    setUser(null);
  };

  const verifyEmail = async (code, email) => {
    const res = await api.verifyEmail(code, email);
    if (res.success) {
      if (res.token) {
        localStorage.setItem('vocalpersona_token', res.token);
        setToken(res.token);
      }
      if (res.user) {
        setUser(res.user);
      }
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        googleLogin,
        appleLogin,
        register,
        guestLogin,
        logout,
        verifyEmail,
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
