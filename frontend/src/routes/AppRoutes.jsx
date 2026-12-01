import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Public pages
import LandingPage from '../pages/public/LandingPage';
import About from '../pages/public/About';
import NotFound from '../pages/public/NotFound';

// Auth pages
import DoctorRegister from '../pages/auth/DoctorRegister';
import DoctorLogin from '../pages/auth/DoctorLogin';
import PatientRegister from '../pages/auth/PatientRegister';
import PatientLogin from '../pages/auth/PatientLogin';
import ReceptionistLogin from '../pages/auth/ReceptionistLogin';
import OTPVerification from '../pages/auth/OTPVerification';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Error pages
import Unauthorized from '../pages/errors/Unauthorized';
import ServerError from '../pages/errors/ServerError';

// Route groups
import DoctorRoutes from './DoctorRoutes';
import ReceptionistRoutes from './ReceptionistRoutes';
import PatientRoutes from './PatientRoutes';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about" element={<About />} />

      {/* Auth Pages */}
      <Route path="/doctor/register" element={<DoctorRegister />} />
      <Route path="/doctor/login" element={<DoctorLogin />} />
      <Route path="/patient/register" element={<PatientRegister />} />
      <Route path="/patient/login" element={<PatientLogin />} />
      <Route path="/receptionist/login" element={<ReceptionistLogin />} />
      <Route path="/otp-verification" element={<OTPVerification />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Portal Nested Routes */}
      {DoctorRoutes}
      {ReceptionistRoutes}
      {PatientRoutes}

      {/* Error & Fallbacks */}
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/server-error" element={<ServerError />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
