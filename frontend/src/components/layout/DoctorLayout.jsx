import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNavigation from './MobileNavigation';
import { useAuth } from '../../context/AuthContext';

const getDoctorHeaderInfo = (pathname, doctorName) => {
  if (pathname.includes('/appointments')) {
    return { title: 'Appointments & Consultations', subtitle: 'Manage today and upcoming patient schedules' };
  }
  if (pathname.includes('/patients')) {
    return { title: 'Patient Registry', subtitle: 'Electronic health records and clinical history' };
  }
  if (pathname.includes('/waiting-patients')) {
    return { title: 'OPD Waiting Room', subtitle: 'Live token queue and triage waiting status' };
  }
  if (pathname.includes('/upcoming-appointments')) {
    return { title: 'Upcoming Consultations', subtitle: 'Scheduled appointments for future dates' };
  }
  if (pathname.includes('/qr-scanner')) {
    return { title: 'Patient QR Scanner', subtitle: 'Instant scan for electronic health records' };
  }
  if (pathname.includes('/prescriptions')) {
    return { title: 'Prescription & Clinical Notes', subtitle: 'A4 prescription designer with digital signing' };
  }
  if (pathname.includes('/revenue')) {
    return { title: 'Clinic Revenue Analytics', subtitle: 'OPD earnings, collection summary and metrics' };
  }
  if (pathname.includes('/receptionist-access')) {
    return { title: 'Receptionist Access Codes', subtitle: 'Secure timed PIN generation for front desk' };
  }
  if (pathname.includes('/profile')) {
    return { title: 'Doctor Credentials & Settings', subtitle: 'Medical registrations, clinic details & timings' };
  }
  return {
    title: 'Doctor Dashboard',
    subtitle: doctorName ? `Welcome back, ${doctorName}` : 'Clinical Workspace',
  };
};

const DoctorLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();
  const { title, subtitle } = getDoctorHeaderInfo(location.pathname, currentUser?.name);

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 pb-16 lg:pb-8">
        <Header
          title={title}
          subtitle={subtitle}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
};

export default DoctorLayout;
