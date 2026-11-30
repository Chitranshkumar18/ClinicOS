import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Clock,
  CalendarDays,
  QrCode,
  FileText,
  DollarSign,
  KeyRound,
  User,
  LogOut,
  CalendarPlus,
  History,
  Pill,
  FlaskConical,
  Receipt,
  Ticket,
  Bell,
  X,
  Stethoscope,
  Building2,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { currentRole, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const doctorNav = [
    { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
    { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
    { name: 'All Patients', path: '/doctor/patients', icon: Users },
    { name: 'Waiting Patients', path: '/doctor/waiting-patients', icon: Clock },
    { name: 'Upcoming Appointments', path: '/doctor/upcoming-appointments', icon: CalendarDays },
    { name: 'QR Scanner', path: '/doctor/qr-scanner', icon: QrCode },
    { name: 'Prescription Editor', path: '/doctor/prescriptions', icon: FileText },
    { name: 'Revenue', path: '/doctor/revenue', icon: DollarSign },
    { name: 'Receptionist Access', path: '/doctor/receptionist-access', icon: KeyRound },
    { name: 'Profile', path: '/doctor/profile', icon: User },
  ];

  const receptionistNav = [
    { name: 'Dashboard', path: '/receptionist/dashboard', icon: LayoutDashboard },
    { name: 'Appointments', path: '/receptionist/appointments', icon: Calendar },
    { name: 'Book Appointment', path: '/receptionist/book-appointment', icon: CalendarPlus },
    { name: 'Patient History', path: '/receptionist/patient-history', icon: History },
    { name: 'Waiting Patients', path: '/receptionist/waiting-patients', icon: Clock },
    { name: 'Today Medicines', path: '/receptionist/today-medicines', icon: Pill },
    { name: 'Lab Reports', path: '/receptionist/lab-reports', icon: FlaskConical },
    { name: 'Billing', path: '/receptionist/billing', icon: Receipt },
    { name: 'Profile', path: '/receptionist/profile', icon: User },
  ];

  const patientNav = [
    { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { name: 'Book Appointment', path: '/patient/book-appointment', icon: CalendarPlus },
    { name: 'My Appointments', path: '/patient/my-appointments', icon: Calendar },
    { name: 'Token Status', path: '/patient/token-status', icon: Ticket },
    { name: 'Medical History', path: '/patient/medical-history', icon: History },
    { name: 'My QR Code', path: '/patient/my-qr-code', icon: QrCode },
    { name: 'My Prescriptions', path: '/patient/my-prescriptions', icon: FileText },
    { name: 'Lab Reports', path: '/patient/my-lab-reports', icon: FlaskConical },
    { name: 'Notifications', path: '/patient/notifications', icon: Bell },
    { name: 'Profile', path: '/patient/profile', icon: User },
  ];

  const navItems =
    currentRole === ROLES.DOCTOR
      ? doctorNav
      : currentRole === ROLES.RECEPTIONIST
      ? receptionistNav
      : patientNav;

  const roleBadge = {
    [ROLES.DOCTOR]: { label: 'Doctor Suite', icon: Stethoscope },
    [ROLES.RECEPTIONIST]: { label: 'Front Desk Desk', icon: Building2 },
    [ROLES.PATIENT]: { label: 'Patient Portal', icon: HeartPulse },
  }[currentRole] || { label: 'Portal', icon: Stethoscope };

  const RoleIcon = roleBadge.icon;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#343A35]/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#F7F6F0] border-r border-[#E8E7DF] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#E8E7DF]">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-[#78927C] flex items-center justify-center text-white font-bold text-sm shadow-xs">
              <span className="text-white font-black text-xs tracking-tighter">C+</span>
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-[#343A35]">
                Clinic<span className="text-[#78927C]">OS</span>
              </span>
              <div className="flex items-center gap-1 text-[10px] text-[#858A83]">
                <RoleIcon className="w-3 h-3 text-[#78927C]" />
                <span className="font-medium capitalize">{roleBadge.label}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#858A83] hover:text-[#343A35] hover:bg-[#E5EAE1]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 text-[10px] uppercase font-bold tracking-wider text-[#858A83] mb-2">
            Main Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onClose?.()}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#78927C] text-white shadow-xs font-semibold'
                      : 'text-[#343A35] hover:bg-[#E5EAE1] hover:text-[#343A35]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-[#858A83]'
                      }`}
                    />
                    <span className="truncate">{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Bottom User & Logout Card */}
        <div className="p-3 border-t border-[#E8E7DF] bg-[#F7F6F0]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#C87570] hover:bg-[#faeeee] transition-colors"
          >
            <div className="flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              <span>Exit to Website</span>
            </div>
            <span className="text-[10px] text-[#858A83]">v1.0</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
