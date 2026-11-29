import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockDoctors, mockPatients } from '../data/mockData';
import { ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Default to doctor for initial rich dashboard review, but easily switchable
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem('clinicos_preview_role') || ROLES.DOCTOR;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const role = localStorage.getItem('clinicos_preview_role') || ROLES.DOCTOR;
    if (role === ROLES.DOCTOR) return { ...mockDoctors[0], role: ROLES.DOCTOR };
    if (role === ROLES.RECEPTIONIST) {
      return {
        id: 'REC-201',
        name: 'Sunita Sharma',
        role: ROLES.RECEPTIONIST,
        clinicName: 'Aura Care Super Speciality Clinic',
        email: 'frontdesk@auraclinic.in',
      };
    }
    return { ...mockPatients[0], role: ROLES.PATIENT };
  });

  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const switchRole = (newRole) => {
    setCurrentRole(newRole);
    localStorage.setItem('clinicos_preview_role', newRole);
    if (newRole === ROLES.DOCTOR) {
      setCurrentUser({ ...mockDoctors[0], role: ROLES.DOCTOR });
    } else if (newRole === ROLES.RECEPTIONIST) {
      setCurrentUser({
        id: 'REC-201',
        name: 'Sunita Sharma',
        role: ROLES.RECEPTIONIST,
        clinicName: 'Aura Care Super Speciality Clinic',
        email: 'frontdesk@auraclinic.in',
      });
    } else if (newRole === ROLES.PATIENT) {
      setCurrentUser({ ...mockPatients[0], role: ROLES.PATIENT });
    }
  };

  const login = (role, userPayload) => {
    setIsAuthenticated(true);
    setCurrentRole(role);
    localStorage.setItem('clinicos_preview_role', role);
    setCurrentUser(userPayload || (role === ROLES.DOCTOR ? mockDoctors[0] : mockPatients[0]));
  };

  const logout = () => {
    // For demo preview, keep role state but allow resetting to public
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        currentRole,
        currentUser,
        isAuthenticated,
        switchRole,
        login,
        logout,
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
