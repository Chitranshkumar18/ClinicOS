import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authService } from '../services/authService';
import { useAuth } from './AuthContext';

const ClinicContext = createContext(null);

export const ClinicProvider = ({ children }) => {
  const { isAuthenticated, currentRole, currentClinic } = useAuth();
  const [clinicInfo, setClinicInfo] = useState(null);

  const [receptionistAccess, setReceptionistAccess] = useState({
    code: null,
    hasActiveCode: false,
    generatedDate: null,
    expiryDate: null,
    daysRemaining: 0,
  });

  const [servingToken, setServingToken] = useState('--');

  useEffect(() => {
    setClinicInfo(currentClinic || null);
  }, [currentClinic]);

  const fetchAccessCodeStatus = useCallback(async () => {
    if (!isAuthenticated || currentRole !== 'doctor') {
      return null;
    }
    try {
      const status = await authService.getReceptionistAccessCodeStatus();
      setReceptionistAccess((prev) => ({
        ...prev,
        hasActiveCode: Boolean(status.hasActiveCode),
        expiryDate: status.expiresAt ? new Date(status.expiresAt).toISOString().split('T')[0] : null,
        daysRemaining: status.daysRemaining || 0,
      }));
      return status;
    } catch {
      return null;
    }
  }, [isAuthenticated, currentRole]);

  const generateNewAccessCode = async () => {
    const res = await authService.generateReceptionistAccessCode();
    const today = new Date();
    setReceptionistAccess({
      code: res.code,
      hasActiveCode: true,
      generatedDate: today.toISOString().split('T')[0],
      expiryDate: res.expiresAt ? new Date(res.expiresAt).toISOString().split('T')[0] : null,
      daysRemaining: res.daysRemaining ?? 5,
    });
    return res.code;
  };

  const revokeAccessCode = async () => {
    await authService.revokeReceptionistAccessCode();
    setReceptionistAccess({
      code: null,
      hasActiveCode: false,
      generatedDate: null,
      expiryDate: null,
      daysRemaining: 0,
    });
  };

  const advanceToken = (nextToken) => {
    setServingToken(nextToken);
  };

  return (
    <ClinicContext.Provider
      value={{
        clinicInfo,
        setClinicInfo,
        receptionistAccess,
        fetchAccessCodeStatus,
        generateNewAccessCode,
        revokeAccessCode,
        servingToken,
        advanceToken,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (!context) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};

export default ClinicContext;
