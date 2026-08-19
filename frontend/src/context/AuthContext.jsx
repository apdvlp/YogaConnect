import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('yogaconnect_user');
    return savedUser ? JSON.parse(savedUser) : {
      id: 1,
      username: 'student1',
      first_name: 'Emma',
      last_name: 'Watson',
      email: 'student@yogaconnect.com',
      role: 'student',
      avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
      bio: 'Yoga enthusiast seeking balance, flexibility, and daily tranquility.'
    };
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
      setUser(data.user);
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
      setUser(data.user);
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

  const switchRole = (newRole) => {
    const rolePresets = {
      student: {
        id: 1,
        username: 'student1',
        first_name: 'Emma',
        last_name: 'Watson',
        email: 'student@yogaconnect.com',
        role: 'student',
        avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
        bio: 'Yoga student exploring mindfulness.'
      },
      instructor: {
        id: 2,
        username: 'maya_lin',
        first_name: 'Maya',
        last_name: 'Lin',
        email: 'maya@yogaconnect.com',
        role: 'instructor',
        avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
        bio: 'Vinyasa Flow & Pranayama lead instructor.'
      },
      admin: {
        id: 3,
        username: 'admin',
        first_name: 'Aria',
        last_name: 'Manager',
        email: 'admin@yogaconnect.com',
        role: 'admin',
        avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
        bio: 'YogaConnect System Admin.'
      }
    };
    if (rolePresets[newRole]) {
      setUser(rolePresets[newRole]);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, switchRole, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
