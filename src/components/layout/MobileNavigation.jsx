import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, QrCode, FileText, Clock, Ticket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const MobileNavigation = () => {
  const { currentRole } = useAuth();

  const doctorTabs = [
    { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
    { name: 'QR Scan', path: '/doctor/qr-scanner', icon: QrCode },
    { name: 'Prescription', path: '/doctor/prescriptions', icon: FileText },
  ];

  const receptionistTabs = [
    { name: 'Dashboard', path: '/receptionist/dashboard', icon: LayoutDashboard },
    { name: 'Queue', path: '/receptionist/waiting-patients', icon: Clock },
    { name: 'Book', path: '/receptionist/book-appointment', icon: Calendar },
    { name: 'Billing', path: '/receptionist/billing', icon: FileText },
  ];

  const patientTabs = [
    { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { name: 'Book', path: '/patient/book-appointment', icon: Calendar },
    { name: 'My Token', path: '/patient/token-status', icon: Ticket },
    { name: 'My QR', path: '/patient/my-qr-code', icon: QrCode },
  ];

  const tabs =
    currentRole === ROLES.DOCTOR
      ? doctorTabs
      : currentRole === ROLES.RECEPTIONIST
      ? receptionistTabs
      : patientTabs;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E8E7DF] px-2 py-1.5 shadow-soft">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-3 rounded-lg text-[10px] font-medium transition-all ${
                  isActive
                    ? 'text-[#78927C] font-semibold'
                    : 'text-[#858A83] hover:text-[#343A35]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-[#78927C]' : 'text-[#858A83]'}`} />
                  <span>{tab.name}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;
