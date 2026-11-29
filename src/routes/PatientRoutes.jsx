import React from 'react';
import { Route } from 'react-router-dom';
import PatientLayout from '../components/layout/PatientLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { ROLES } from '../utils/constants';

import PatientDashboard from '../pages/patient/PatientDashboard';
import PatientBookAppointment from '../pages/patient/BookAppointment';
import MyAppointments from '../pages/patient/MyAppointments';
import RescheduleAppointment from '../pages/patient/RescheduleAppointment';
import TokenStatus from '../pages/patient/TokenStatus';
import MyMedicalHistory from '../pages/patient/MyMedicalHistory';
import MyQRCode from '../pages/patient/MyQRCode';
import MyPrescriptions from '../pages/patient/MyPrescriptions';
import MyLabReports from '../pages/patient/MyLabReports';
import Notifications from '../pages/patient/Notifications';
import PatientProfile from '../pages/patient/PatientProfile';

export const PatientRoutes = (
  <Route
    path="/patient"
    element={
      <ProtectedRoute allowedRoles={[ROLES.PATIENT]}>
        <PatientLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<PatientDashboard />} />
    <Route path="dashboard" element={<PatientDashboard />} />
    <Route path="book-appointment" element={<PatientBookAppointment />} />
    <Route path="my-appointments" element={<MyAppointments />} />
    <Route path="reschedule" element={<RescheduleAppointment />} />
    <Route path="token-status" element={<TokenStatus />} />
    <Route path="medical-history" element={<MyMedicalHistory />} />
    <Route path="my-qr-code" element={<MyQRCode />} />
    <Route path="my-prescriptions" element={<MyPrescriptions />} />
    <Route path="my-lab-reports" element={<MyLabReports />} />
    <Route path="notifications" element={<Notifications />} />
    <Route path="profile" element={<PatientProfile />} />
  </Route>
);

export default PatientRoutes;
