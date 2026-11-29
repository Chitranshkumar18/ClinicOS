import React, { createContext, useContext, useState } from 'react';
import { CLINIC_INFO } from '../utils/constants';

const ClinicContext = createContext(null);

export const ClinicProvider = ({ children }) => {
  const [clinicInfo, setClinicInfo] = useState(CLINIC_INFO);

  // 6-digit Receptionist access code valid for 5 days
  const [receptionistAccess, setReceptionistAccess] = useState({
    code: '849201',
    generatedDate: '2026-11-28',
    expiryDate: '2026-12-03',
    daysRemaining: 4,
  });

  const [servingToken, setServingToken] = useState('02');

  const generateNewAccessCode = () => {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(today.getDate() + 5);

    setReceptionistAccess({
      code: newCode,
      generatedDate: today.toISOString().split('T')[0],
      expiryDate: expiry.toISOString().split('T')[0],
      daysRemaining: 5,
    });
    return newCode;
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
        generateNewAccessCode,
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
