import React from 'react';
import { Route } from 'react-router-dom';
import ReceptionistLayout from '../components/layout/ReceptionistLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { ROLES } from '../utils/constants';

import ReceptionistDashboard from '../pages/receptionist/ReceptionistDashboard';
import BookAppointment from '../pages/receptionist/BookAppointment';
import ReceptionistAppointments from '../pages/receptionist/Appointments';
import ReceptionistPatientHistory from '../pages/receptionist/PatientHistory';
import ReceptionistWaitingPatients from '../pages/receptionist/WaitingPatients';
import TodayMedicines from '../pages/receptionist/TodayMedicines';
import ReceptionistLabReports from '../pages/receptionist/LabReports';
import UploadLabReport from '../pages/receptionist/UploadLabReport';
import Billing from '../pages/receptionist/Billing';
import ReceptionistProfile from '../pages/receptionist/ReceptionistProfile';

export const ReceptionistRoutes = (
  <Route
    path="/receptionist"
    element={
      <ProtectedRoute allowedRoles={[ROLES.RECEPTIONIST]}>
        <ReceptionistLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<ReceptionistDashboard />} />
    <Route path="dashboard" element={<ReceptionistDashboard />} />
    <Route path="book-appointment" element={<BookAppointment />} />
    <Route path="appointments" element={<ReceptionistAppointments />} />
    <Route path="patient-history" element={<ReceptionistPatientHistory />} />
    <Route path="waiting-patients" element={<ReceptionistWaitingPatients />} />
    <Route path="today-medicines" element={<TodayMedicines />} />
    <Route path="lab-reports" element={<ReceptionistLabReports />} />
    <Route path="upload-lab-report" element={<UploadLabReport />} />
    <Route path="billing" element={<Billing />} />
    <Route path="profile" element={<ReceptionistProfile />} />
  </Route>
);

export default ReceptionistRoutes;
