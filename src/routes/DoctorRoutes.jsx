import React from 'react';
import { Route } from 'react-router-dom';
import DoctorLayout from '../components/layout/DoctorLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { ROLES } from '../utils/constants';

import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorAppointments from '../pages/doctor/Appointments';
import PatientList from '../pages/doctor/PatientList';
import PatientHistory from '../pages/doctor/PatientHistory';
import WaitingPatients from '../pages/doctor/WaitingPatients';
import UpcomingAppointments from '../pages/doctor/UpcomingAppointments';
import Consultation from '../pages/doctor/Consultation';
import PrescriptionEditor from '../pages/doctor/PrescriptionEditor';
import A4Prescription from '../pages/doctor/A4Prescription';
import QRScanner from '../pages/doctor/QRScanner';
import Revenue from '../pages/doctor/Revenue';
import ReceptionistAccess from '../pages/doctor/ReceptionistAccess';
import DoctorProfile from '../pages/doctor/DoctorProfile';

export const DoctorRoutes = (
  <Route
    path="/doctor"
    element={
      <ProtectedRoute allowedRoles={[ROLES.DOCTOR]}>
        <DoctorLayout />
      </ProtectedRoute>
    }
  >
    <Route index element={<DoctorDashboard />} />
    <Route path="dashboard" element={<DoctorDashboard />} />
    <Route path="appointments" element={<DoctorAppointments />} />
    <Route path="patients" element={<PatientList />} />
    <Route path="patients/history" element={<PatientHistory />} />
    <Route path="waiting-patients" element={<WaitingPatients />} />
    <Route path="upcoming-appointments" element={<UpcomingAppointments />} />
    <Route path="consultation" element={<Consultation />} />
    <Route path="prescriptions" element={<PrescriptionEditor />} />
    <Route path="prescriptions/a4" element={<A4Prescription />} />
    <Route path="qr-scanner" element={<QRScanner />} />
    <Route path="revenue" element={<Revenue />} />
    <Route path="receptionist-access" element={<ReceptionistAccess />} />
    <Route path="profile" element={<DoctorProfile />} />
  </Route>
);

export default DoctorRoutes;
