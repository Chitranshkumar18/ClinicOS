import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNavigation from './MobileNavigation';
import { useAuth } from '../../context/AuthContext';

const getPatientHeaderInfo = (pathname, patientName) => {
  if (pathname.includes('/book-appointment')) {
    return { title: 'Book Doctor Consultation', subtitle: 'Choose doctor, date and preferred time slot' };
  }
  if (pathname.includes('/my-appointments')) {
    return { title: 'My Appointments', subtitle: 'View upcoming, past and rescheduled bookings' };
  }
  if (pathname.includes('/token-status')) {
    return { title: 'Live Queue & Token Tracker', subtitle: 'Real-time estimated waiting time and serving token' };
  }
  if (pathname.includes('/medical-history')) {
    return { title: 'My Medical Records', subtitle: 'Complete consultation history, diagnoses and notes' };
  }
  if (pathname.includes('/my-qr-code')) {
    return { title: 'My Health Card QR', subtitle: 'Contactless check-in at clinic front desk' };
  }
  if (pathname.includes('/my-prescriptions')) {
    return { title: 'Digital Prescriptions', subtitle: 'Verified medical prescriptions ready for download & print' };
  }
  if (pathname.includes('/my-lab-reports')) {
    return { title: 'Diagnostic Reports', subtitle: 'Pathology and test results uploaded by the clinic' };
  }
  if (pathname.includes('/notifications')) {
    return { title: 'Health Notifications', subtitle: 'Appointment reminders and clinical alerts' };
  }
  if (pathname.includes('/profile')) {
    return { title: 'Personal Health Profile', subtitle: 'Emergency contacts, allergies and blood group' };
  }
  return {
    title: 'Patient Dashboard',
    subtitle: patientName ? `Welcome back, ${patientName}` : 'Personal Health Portal',
  };
};

const PatientLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { currentUser } = useAuth();
  const { title, subtitle } = getPatientHeaderInfo(location.pathname, currentUser?.name);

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

export default PatientLayout;
