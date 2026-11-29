import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentRole, isAuthenticated } = useAuth();
  const location = useLocation();

  // If role is specified and does not match, redirect or allow preview transition
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentRole)) {
    // For seamless preview, we can let user view or redirect to their portal
    return <Navigate to={`/${currentRole}/dashboard`} replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
