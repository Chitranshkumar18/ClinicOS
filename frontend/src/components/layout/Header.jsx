import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  User,
  LogOut,
  ChevronDown,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const Header = ({ title, subtitle, onToggleSidebar }) => {
  const navigate = useNavigate();
  const { currentRole, currentUser, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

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

        {/* Right: Notifications + User Avatar */}
        <div className="flex items-center gap-2 sm:gap-3">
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
                  {currentUser?.name || 'User'}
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
                  <p className="text-xs font-semibold text-[#343A35] truncate">{currentUser?.name || 'User'}</p>
                  <p className="text-[10px] text-[#858A83] truncate">{currentUser?.email || ''}</p>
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
