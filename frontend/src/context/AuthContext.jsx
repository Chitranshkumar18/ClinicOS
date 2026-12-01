import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { clearCsrfToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentRole, setCurrentRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentClinic, setCurrentClinic] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authService.getMe();
      if (data?.user) {
        setCurrentUser(data.user);
        setCurrentRole(data.user.role);
        setCurrentClinic(data.clinic || null);
        setIsAuthenticated(true);
      } else {
        setCurrentUser(null);
        setCurrentRole(null);
        setCurrentClinic(null);
        setIsAuthenticated(false);
      }
    } catch {
      setCurrentUser(null);
      setCurrentRole(null);
      setCurrentClinic(null);
      setIsAuthenticated(false);
      clearCsrfToken();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = (role, userPayload, clinicPayload = null) => {
    const resolvedRole = (userPayload?.role || role || '').toLowerCase();
    setIsAuthenticated(true);
    setCurrentRole(resolvedRole);
    setCurrentUser(userPayload ? { ...userPayload, role: resolvedRole } : null);
    setCurrentClinic(clinicPayload || null);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear client state even if session already expired
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setCurrentRole(null);
      setCurrentClinic(null);
      clearCsrfToken();
    }
  };

  const logoutAll = async () => {
    try {
      await authService.logoutAll();
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
      setCurrentRole(null);
      setCurrentClinic(null);
      clearCsrfToken();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentRole,
        currentUser,
        currentClinic,
        isAuthenticated,
        loading,
        login,
        logout,
        logoutAll,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
