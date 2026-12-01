import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

const getLoginRouteForPath = (pathname) => {
  if (pathname.startsWith('/doctor')) return '/doctor/login';
  if (pathname.startsWith('/receptionist')) return '/receptionist/login';
  return '/patient/login';
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentRole, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F0] flex items-center justify-center">
        <Loader size="lg" text="Verifying session..." />
      </div>
    );
  }

  if (!isAuthenticated || !currentRole) {
    return (
      <Navigate
        to={getLoginRouteForPath(location.pathname)}
        replace
        state={{ from: location }}
      />
    );
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(currentRole)) {
    return <Navigate to={`/${currentRole}/dashboard`} replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;
