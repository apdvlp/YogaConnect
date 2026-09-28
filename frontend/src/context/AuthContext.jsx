import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';
import defaultAvatar from '../assets/default-avatar.png';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('yogaconnect_user');
    const parsed = savedUser ? JSON.parse(savedUser) : null;
    if (parsed && typeof parsed === 'object') {
      return {
        ...parsed,
        avatar_url: parsed.avatar_url || defaultAvatar
      };
    }
    return null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('yogaconnect_token') || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      localStorage.setItem('yogaconnect_token', token);
    } else {
      localStorage.removeItem('yogaconnect_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('yogaconnect_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('yogaconnect_user');
    }
  }, [user]);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await authService.login(username, password);
      const userObj = {
        ...data.user,
        avatar_url: data.user.avatar_url || defaultAvatar
      };
      setUser(userObj);
      setToken(data.token);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await authService.register(userData);
      const userObj = {
        ...data.user,
        avatar_url: data.user.avatar_url || defaultAvatar
      };
      setUser(userObj);
      setToken(data.token);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('yogaconnect_user');
    localStorage.removeItem('yogaconnect_token');
  };

  const switchRole = (newRole = 'student') => {
    if (newRole === 'admin') {
      setUser({
        id: 99,
        username: 'admin',
        first_name: 'Aria',
        last_name: 'Manager',
        email: 'admin@yogaconnect.com',
        role: 'admin',
        avatar_url: defaultAvatar,
        bio: 'YogaConnect Administrator & Lead Coordinator.'
      });
    } else {
      setUser({
        id: 1,
        username: 'student1',
        first_name: 'Emma',
        last_name: 'Watson',
        email: 'student@yogaconnect.com',
        role: 'student',
        avatar_url: defaultAvatar,
        bio: 'Yoga student exploring mindfulness.'
      });
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, switchRole, setUser, defaultAvatar }}>
      {children}
    </AuthContext.Provider>
  );
};

export { useAuth } from './useAuth';
