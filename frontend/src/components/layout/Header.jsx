import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Search,
  User,
  LogOut,
  ChevronDown,
  Menu,
  ShieldCheck,
  Stethoscope,
  Building2,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const Header = ({ title, subtitle, onToggleSidebar }) => {
  const navigate = useNavigate();
  const { currentRole, currentUser, switchRole, logout } = useAuth();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleRoleChange = (role) => {
    switchRole(role);
    setShowRoleMenu(false);
    navigate(`/${role}/dashboard`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const roleLabels = {
    [ROLES.DOCTOR]: { name: 'Doctor Portal', icon: Stethoscope, color: 'text-[#78927C]' },
    [ROLES.RECEPTIONIST]: { name: 'Receptionist Desk', icon: Building2, color: 'text-[#D6B77A]' },
    [ROLES.PATIENT]: { name: 'Patient Portal', icon: HeartPulse, color: 'text-[#6E9878]' },
  };

  const ActiveRoleIcon = roleLabels[currentRole]?.icon || Stethoscope;

  return (
    <header className="sticky top-0 z-30 bg-[#F7F6F0]/95 backdrop-blur-md border-b border-[#E8E7DF] px-4 sm:px-6 py-3 transition-all">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Page Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-[#343A35] hover:bg-[#E5EAE1] transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-[#343A35] tracking-tight line-clamp-1">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-[#858A83] hidden sm:block line-clamp-1">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right: Role Switcher Pill + Notifications + User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Portal Preview Switcher Badge */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5EAE1] text-[#343A35] hover:bg-[#d8e1d3] border border-[#d2dbcd] text-xs font-medium transition-all shadow-xs"
              title="Switch UI Preview Role"
            >
              <ActiveRoleIcon className={`w-3.5 h-3.5 ${roleLabels[currentRole]?.color}`} />
              <span className="hidden md:inline font-semibold">
                {roleLabels[currentRole]?.name}
              </span>
              <span className="md:hidden capitalize font-semibold">{currentRole}</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-white/70 rounded text-[#858A83] font-mono">
                Preview
              </span>
              <ChevronDown className="w-3 h-3 text-[#858A83]" />
            </button>

            {showRoleMenu && (
              <div
                className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-soft-lg border border-[#E8E7DF] py-1.5 z-50 animate-in fade-in"
                onMouseLeave={() => setShowRoleMenu(false)}
              >
                <div className="px-3 py-1.5 border-b border-[#E8E7DF]">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-[#858A83]">
                    Switch Portal View (Preview)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRoleChange(ROLES.DOCTOR)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-left hover:bg-[#F7F6F0] transition-colors ${
                    currentRole === ROLES.DOCTOR ? 'bg-[#E5EAE1]/60 font-semibold text-[#343A35]' : 'text-[#343A35]'
                  }`}
                >
                  <Stethoscope className="w-4 h-4 text-[#78927C]" />
                  <div>
                    <p className="font-medium">Doctor Portal</p>
                    <p className="text-[10px] text-[#858A83]">OPD, Prescriptions & Records</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange(ROLES.RECEPTIONIST)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-left hover:bg-[#F7F6F0] transition-colors ${
                    currentRole === ROLES.RECEPTIONIST ? 'bg-[#E5EAE1]/60 font-semibold text-[#343A35]' : 'text-[#343A35]'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-[#D6B77A]" />
                  <div>
                    <p className="font-medium">Receptionist Desk</p>
                    <p className="text-[10px] text-[#858A83]">Queue, Booking & Billing</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleChange(ROLES.PATIENT)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs text-left hover:bg-[#F7F6F0] transition-colors ${
                    currentRole === ROLES.PATIENT ? 'bg-[#E5EAE1]/60 font-semibold text-[#343A35]' : 'text-[#343A35]'
                  }`}
                >
                  <HeartPulse className="w-4 h-4 text-[#6E9878]" />
                  <div>
                    <p className="font-medium">Patient Portal</p>
                    <p className="text-[10px] text-[#858A83]">Appointments, QR & History</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Notifications Button */}
          <button
            type="button"
            onClick={() => {
              if (currentRole === ROLES.PATIENT) navigate('/patient/notifications');
            }}
            className="relative p-2 rounded-lg text-[#858A83] hover:text-[#343A35] hover:bg-[#E5EAE1] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D6B77A]" />
          </button>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#E5EAE1] transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#78927C] text-white flex items-center justify-center font-semibold text-xs shadow-xs">
                {currentUser?.name?.charAt(0) || 'U'}
              </div>
              <div className="hidden xl:block text-left">
                <p className="text-xs font-semibold text-[#343A35] leading-none line-clamp-1">
                  {currentUser?.name}
                </p>
                <p className="text-[10px] text-[#858A83] capitalize mt-0.5">{currentRole}</p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#858A83] hidden sm:block" />
            </button>

            {showProfileMenu && (
              <div
                className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-soft-lg border border-[#E8E7DF] py-1.5 z-50 animate-in fade-in"
                onMouseLeave={() => setShowProfileMenu(false)}
              >
                <div className="px-3 py-2 border-b border-[#E8E7DF]">
                  <p className="text-xs font-semibold text-[#343A35] truncate">{currentUser?.name}</p>
                  <p className="text-[10px] text-[#858A83] truncate">{currentUser?.email || 'user@clinicos.in'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate(`/${currentRole}/profile`);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#343A35] hover:bg-[#F7F6F0] transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-[#858A83]" />
                  <span>View Profile</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#C87570] hover:bg-[#faeeee] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out / Exit Portal</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
