import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNavigation from './MobileNavigation';
import { useAuth } from '../../context/AuthContext';

const getReceptionistHeaderInfo = (pathname, clinicName) => {
  if (pathname.includes('/book-appointment')) {
    return { title: 'Book OPD Appointment', subtitle: 'Search patient, assign doctor and issue token' };
  }
  if (pathname.includes('/appointments')) {
    return { title: 'Daily Appointment Schedule', subtitle: 'Comprehensive queue and slot management' };
  }
  if (pathname.includes('/patient-history')) {
    return { title: 'Patient Record Lookup', subtitle: 'Read-only clinical history and past visits' };
  }
  if (pathname.includes('/waiting-patients')) {
    return { title: 'Live Queue & Token Status', subtitle: 'Real-time patient waiting lounge management' };
  }
  if (pathname.includes('/today-medicines')) {
    return { title: "Today's Prescribed Medicines", subtitle: 'Medication dispense review for pharmacy and desk' };
  }
  if (pathname.includes('/lab-reports')) {
    return { title: 'Diagnostic Lab Reports', subtitle: 'Upload and attach pathology/radiology reports' };
  }
  if (pathname.includes('/billing')) {
    return { title: 'OPD Billing & Invoices', subtitle: 'Fee collection, receipt printing and payment status' };
  }
  if (pathname.includes('/profile')) {
    return { title: 'Front Desk Profile', subtitle: 'Clinic front office settings and support' };
  }
  return { title: 'Front Desk Dashboard', subtitle: clinicName || 'Clinic Reception Desk' };
};

const ReceptionistLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { currentClinic, currentUser } = useAuth();
  const { title, subtitle } = getReceptionistHeaderInfo(
    location.pathname,
    currentClinic?.name || currentUser?.clinicName
  );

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

export default ReceptionistLayout;
