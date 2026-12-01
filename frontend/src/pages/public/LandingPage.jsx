import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Stethoscope,
  Building2,
  HeartPulse,
  CalendarCheck2,
  FileCheck2,
  QrCode,
  FlaskConical,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  LogIn,
  UserPlus,
  KeyRound,
  Activity,
  Layers,
} from 'lucide-react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const LandingPage = () => {
  const navigate = useNavigate();
  const { switchRole } = useAuth();
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const portalMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (portalMenuRef.current && !portalMenuRef.current.contains(event.target)) {
        setPortalMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPortalMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleEnterPortal = (role) => {
    switchRole(role);
    navigate(`/${role}/dashboard`);
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] text-[#343A35] flex flex-col">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-[#F7F6F0]/90 backdrop-blur-md border-b border-[#E8E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#78927C] flex items-center justify-center text-white font-black text-base shadow-sm">
              C+
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-[#343A35]">
                Clinic<span className="text-[#78927C]">OS</span>
              </span>
              <p className="text-[10px] font-medium tracking-wider uppercase text-[#858A83]">
                Clinical Suite
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#343A35]">
            <a href="#features" className="hover:text-[#78927C] transition-colors">
              Features
            </a>
            <a href="#portals" className="hover:text-[#78927C] transition-colors">
              Three Portals
            </a>
            <a href="#prescriptions" className="hover:text-[#78927C] transition-colors">
              Digital Prescriptions
            </a>
            <a href="#qr-records" className="hover:text-[#78927C] transition-colors">
              QR Records
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Desktop Portal Access Dropdown */}
            <div className="relative hidden md:block" ref={portalMenuRef}>
              <button
                type="button"
                onClick={() => setPortalMenuOpen((prev) => !prev)}
                aria-expanded={portalMenuOpen}
                aria-haspopup="true"
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-[#E8E7DF] bg-white text-[#343A35] hover:bg-[#F7F6F0] hover:border-[#78927C]/50 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#78927C] focus:ring-offset-2"
              >
                <LogIn className="w-3.5 h-3.5 text-[#78927C]" />
                <span>Portal Access</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#858A83] transition-transform duration-200 ${
                    portalMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {portalMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-2 z-50">
                  {/* Doctor Portal */}
                  <div className="p-2">
                    <div className="flex items-center gap-2 px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#78927C]">
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Doctor Portal</span>
                    </div>
                    <div className="space-y-0.5">
                      <Link
                        to="/doctor/login"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#343A35] hover:bg-[#E5EAE1]/60 transition-colors"
                      >
                        <span>Doctor Login</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#858A83]" />
                      </Link>
                      <Link
                        to="/doctor/register"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#343A35] hover:bg-[#E5EAE1]/60 transition-colors"
                      >
                        <span>Register Clinic</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#858A83]" />
                      </Link>
                    </div>
                  </div>

                  <div className="my-1 border-t border-[#E8E7DF]" />

                  {/* Receptionist Portal */}
                  <div className="p-2">
                    <div className="flex items-center gap-2 px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9a7332]">
                      <Building2 className="w-3.5 h-3.5 text-[#D6B77A]" />
                      <span>Receptionist Portal</span>
                    </div>
                    <Link
                      to="/receptionist/login"
                      onClick={() => setPortalMenuOpen(false)}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#343A35] hover:bg-[#fbf4e8] transition-colors"
                    >
                      <span>Receptionist Login</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#858A83]" />
                    </Link>
                  </div>

                  <div className="my-1 border-t border-[#E8E7DF]" />

                  {/* Patient Portal */}
                  <div className="p-2">
                    <div className="flex items-center gap-2 px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#52775b]">
                      <HeartPulse className="w-3.5 h-3.5 text-[#6E9878]" />
                      <span>Patient Portal</span>
                    </div>
                    <div className="space-y-0.5">
                      <Link
                        to="/patient/login"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#343A35] hover:bg-[#E5EAE1]/60 transition-colors"
                      >
                        <span>Patient Login</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#858A83]" />
                      </Link>
                      <Link
                        to="/patient/register"
                        onClick={() => setPortalMenuOpen(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium text-[#343A35] hover:bg-[#E5EAE1]/60 transition-colors"
                      >
                        <span>Patient Registration</span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#858A83]" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => handleEnterPortal(ROLES.DOCTOR)}
            >
              Live Demo
            </Button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-lg border border-[#E8E7DF] bg-white text-[#343A35] hover:bg-[#E5EAE1]/50 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Responsive Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E8E7DF] bg-white/95 backdrop-blur-md px-4 py-4 space-y-4 shadow-soft-md">
            <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#E8E7DF] text-xs font-medium text-[#343A35]">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-[#F7F6F0]"
              >
                Features
              </a>
              <a
                href="#portals"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-[#F7F6F0]"
              >
                Three Portals
              </a>
              <a
                href="#prescriptions"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-[#F7F6F0]"
              >
                Digital Prescriptions
              </a>
              <a
                href="#qr-records"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-[#F7F6F0]"
              >
                QR Records
              </a>
            </div>

            {/* Doctor Portal Mobile Links */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] flex items-center gap-1.5 px-1">
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Doctor Portal</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/doctor/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg border border-[#E8E7DF] bg-[#F7F6F0] text-xs font-semibold text-[#343A35] text-center hover:border-[#78927C]"
                >
                  Doctor Login
                </Link>
                <Link
                  to="/doctor/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg border border-[#E8E7DF] bg-white text-xs font-semibold text-[#343A35] text-center hover:border-[#78927C]"
                >
                  Register Clinic
                </Link>
              </div>
            </div>

            {/* Receptionist Portal Mobile Link */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7332] flex items-center gap-1.5 px-1">
                <Building2 className="w-3.5 h-3.5 text-[#D6B77A]" />
                <span>Receptionist Portal</span>
              </p>
              <Link
                to="/receptionist/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full px-3 py-2 rounded-lg border border-[#E8E7DF] bg-[#fbf4e8]/70 text-xs font-semibold text-[#343A35] text-center hover:border-[#D6B77A]"
              >
                Receptionist Login
              </Link>
            </div>

            {/* Patient Portal Mobile Links */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#52775b] flex items-center gap-1.5 px-1">
                <HeartPulse className="w-3.5 h-3.5 text-[#6E9878]" />
                <span>Patient Portal</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/patient/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg border border-[#E8E7DF] bg-[#F7F6F0] text-xs font-semibold text-[#343A35] text-center hover:border-[#6E9878]"
                >
                  Patient Login
                </Link>
                <Link
                  to="/patient/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg border border-[#E8E7DF] bg-white text-xs font-semibold text-[#343A35] text-center hover:border-[#6E9878]"
                >
                  Patient Registration
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5EAE1] text-[#343A35] border border-[#d2dbcd] text-xs font-semibold mb-6">
              <Sparkles className="w-4 h-4 text-[#D6B77A]" />
              <span>Next-Gen Multi-Portal Hospital & OPD Operating System</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#343A35] leading-[1.15]">
              Smarter Clinic Management.{' '}
              <span className="text-[#78927C] underline decoration-[#D6B77A] decoration-wavy decoration-2">
                Better Patient Care.
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#858A83] leading-relaxed max-w-2xl mx-auto">
              Empower your practice with an integrated clinical ecosystem. Connect doctors, front desk
              receptionists, and patients seamlessly through instant QR check-in, real-time token
              tracking, and verified A4 digital prescriptions.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Button
                variant="primary"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
                onClick={() => handleEnterPortal(ROLES.DOCTOR)}
                className="w-full sm:w-auto"
              >
                Get Started
              </Button>
              <a href="#portals" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full">
                  Explore Features
                </Button>
              </a>
            </div>

            {/* Quick Metrics Bar */}
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-[#E8E7DF]">
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#343A35]">3 Portals</p>
                <p className="text-xs text-[#858A83] mt-0.5">Doctor, Desk & Patient</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#78927C]">100%</p>
                <p className="text-xs text-[#858A83] mt-0.5">Paperless Prescription</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#D6B77A]">Instant</p>
                <p className="text-xs text-[#858A83] mt-0.5">QR Health Record Sync</p>
              </div>
              <div className="p-3">
                <p className="text-2xl sm:text-3xl font-extrabold text-[#343A35]">Live Token</p>
                <p className="text-xs text-[#858A83] mt-0.5">Zero Queue Confusion</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Portal Introduction Cards */}
      <section id="portals" className="py-16 bg-[#E5EAE1]/40 border-y border-[#E8E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#343A35] tracking-tight">
              Three Dedicated Portals. One Unified Platform.
            </h2>
            <p className="text-sm text-[#858A83] mt-2">
              Tailored workspaces specifically designed for each stakeholder in clinical healthcare.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Doctor Portal Card */}
            <div className="card-clean-hover p-6 sm:p-8 flex flex-col justify-between bg-white relative">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mb-5 shadow-xs">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#E5EAE1] text-[#78927C] text-[11px] font-bold uppercase tracking-wider mb-2">
                  Clinical Care
                </div>
                <h3 className="text-xl font-bold text-[#343A35]">Doctor Portal</h3>
                <p className="text-xs text-[#858A83] mt-2 leading-relaxed">
                  Streamlined consultation flow, live waiting room triage, camera-based QR record
                  scanner, and precision A4 prescription generation with digital sign-off.
                </p>

                <ul className="mt-5 space-y-2 text-xs text-[#343A35]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#78927C]" />
                    <span>Live OPD Queue & Next Patient Call</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#78927C]" />
                    <span>Standardized A4 Prescription Template</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#78927C]" />
                    <span>Secure 5-Day Receptionist Access PIN</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#78927C]" />
                    <span>Clinic Revenue & Consult Metrics</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-[#E8E7DF] space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={LogIn}
                    onClick={() => navigate('/doctor/login')}
                  >
                    Login
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={UserPlus}
                    onClick={() => navigate('/doctor/register')}
                  >
                    Register Clinic
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => handleEnterPortal(ROLES.DOCTOR)}
                >
                  Enter Doctor Portal
                </Button>
              </div>
            </div>

            {/* Receptionist Portal Card */}
            <div className="card-clean-hover p-6 sm:p-8 flex flex-col justify-between bg-white relative">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center mb-5 shadow-xs">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#fbf4e8] text-[#9a7332] text-[11px] font-bold uppercase tracking-wider mb-2">
                  Front Office
                </div>
                <h3 className="text-xl font-bold text-[#343A35]">Receptionist Desk</h3>
                <p className="text-xs text-[#858A83] mt-2 leading-relaxed">
                  Lightning-fast patient registration, sequential token management, appointment
                  booking, diagnostic report attachment, and transparent OPD billing.
                </p>

                <ul className="mt-5 space-y-2 text-xs text-[#343A35]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D6B77A]" />
                    <span>Sequential Token Generation (01, 02...)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D6B77A]" />
                    <span>Read-Only Patient Record Lookup</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D6B77A]" />
                    <span>Today's Prescribed Medicine Summary</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D6B77A]" />
                    <span>Printable OPD Invoices & Receipts</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-[#E8E7DF] space-y-2">
                <Button
                  variant="champagne"
                  size="sm"
                  className="w-full"
                  icon={KeyRound}
                  onClick={() => navigate('/receptionist/login')}
                >
                  Login with Access Code
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => handleEnterPortal(ROLES.RECEPTIONIST)}
                >
                  Enter Reception Desk
                </Button>
              </div>
            </div>

            {/* Patient Portal Card */}
            <div className="card-clean-hover p-6 sm:p-8 flex flex-col justify-between bg-white relative">
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center mb-5 shadow-xs">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#E5EAE1] text-[#52775b] text-[11px] font-bold uppercase tracking-wider mb-2">
                  Patient Health
                </div>
                <h3 className="text-xl font-bold text-[#343A35]">Patient Portal</h3>
                <p className="text-xs text-[#858A83] mt-2 leading-relaxed">
                  Self-service appointment scheduling, live token tracking with waiting time estimates,
                  secure health card QR code, and 24/7 prescription downloads.
                </p>

                <ul className="mt-5 space-y-2 text-xs text-[#343A35]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6E9878]" />
                    <span>Live Serving Token Tracker</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6E9878]" />
                    <span>Personal Health Card QR Code</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6E9878]" />
                    <span>A4 PDF Prescriptions & Lab Results</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6E9878]" />
                    <span>Appointment Reminders & Alerts</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-[#E8E7DF] space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 min-w-[100px]"
                    icon={LogIn}
                    onClick={() => navigate('/patient/login')}
                  >
                    Login
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 whitespace-nowrap"
                    icon={UserPlus}
                    onClick={() => navigate('/patient/register')}
                  >
                    Create Patient Account
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => handleEnterPortal(ROLES.PATIENT)}
                >
                  Enter Patient Portal
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Appointment Management Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAE1] text-[#78927C] text-xs font-semibold mb-3">
                <CalendarCheck2 className="w-4 h-4" />
                <span>Smart Queue & Appointment Flow</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#343A35] tracking-tight leading-snug">
                Eliminate Crowded Waiting Rooms with Live Sequential Tokens
              </h2>
              <p className="text-sm sm:text-base text-[#858A83] mt-4 leading-relaxed">
                ClinicOS replaces chaotic paper tokens with dynamic sequential numbering (01, 02, 03...).
                Patients track their exact turn and estimated waiting minutes from their smartphones,
                while receptionists maintain order with 1-click status transitions.
              </p>

              <div className="mt-6 space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E5EAE1] text-[#78927C] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                    1
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#343A35]">Instant Token Issuance</h4>
                    <p className="text-xs text-[#858A83]">
                      Front desk checks in walk-in or booked patients and automatically issues token numbers.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                    2
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#343A35]">Real-Time Waiting Status</h4>
                    <p className="text-xs text-[#858A83]">
                      Displays serving token, patients ahead, and average consult duration.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                    3
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[#343A35]">Seamless OPD Consultation Call</h4>
                    <p className="text-xs text-[#858A83]">
                      Doctors call the next patient into the consultation chamber with one click.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Card */}
            <div className="card-clean p-6 bg-white shadow-soft-lg border border-[#E8E7DF]">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E7DF]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#6E9878]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#343A35]">
                    Live OPD Queue Display
                  </span>
                </div>
                <span className="text-xs font-mono font-medium text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
                  Real-time Sync
                </span>
              </div>

              <div className="py-6 text-center bg-[#F7F6F0]/60 rounded-xl my-4 border border-[#E8E7DF]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#858A83]">
                  Currently Serving
                </p>
                <div className="text-5xl font-black text-[#343A35] font-mono tracking-tight mt-1">
                  #02
                </div>
                <p className="text-xs text-[#78927C] font-semibold mt-1">
                  Ramesh Kulkarni • In Consultation
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 rounded-lg bg-[#F7F6F0] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#78927C]">#03</span>
                    <span className="font-medium text-[#343A35]">Priyanka Sundaram</span>
                  </div>
                  <span className="text-[#D6B77A] font-semibold">Next in 12 mins</span>
                </div>
                <div className="p-3 rounded-lg bg-[#F7F6F0] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#858A83]">#04</span>
                    <span className="font-medium text-[#343A35]">Sunita Mehra</span>
                  </div>
                  <span className="text-[#858A83]">Waiting Lounge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Digital Prescriptions Section */}
      <section id="prescriptions" className="py-20 bg-[#E5EAE1]/30 border-y border-[#E8E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Visual Prescription Thumbnail */}
            <div className="card-clean p-6 bg-white shadow-soft-lg border border-[#E8E7DF] order-2 lg:order-1">
              <div className="border border-[#E8E7DF] p-6 rounded-lg bg-[#F7F6F0]/40">
                <div className="flex justify-between items-start border-b border-[#E8E7DF] pb-4">
                  <div>
                    <h4 className="font-bold text-sm text-[#343A35]">Aura Care Super Speciality Clinic</h4>
                    <p className="text-[10px] text-[#858A83]">Dr. Vikramaditya Sharma, MD (Reg: MCI-2014-984210)</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded">
                    RX/2026/0982
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] py-3 border-b border-[#E8E7DF] text-[#343A35]">
                  <p><strong>Patient:</strong> Aarav Patel (38y/M)</p>
                  <p><strong>Date:</strong> 29 Nov 2026</p>
                  <p className="col-span-2"><strong>Diagnosis:</strong> Type-2 Diabetes Mellitus with Essential HTN</p>
                </div>
                <div className="py-3 text-[10px] space-y-1.5">
                  <div className="flex justify-between font-semibold text-[#78927C]">
                    <span>1. Tab. Glycomet-GP 1/500</span>
                    <span>1-0-1 (30 Days)</span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#78927C]">
                    <span>2. Tab. Telma 40</span>
                    <span>1-0-0 (30 Days)</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#E8E7DF] flex items-center justify-between text-[10px] text-[#858A83]">
                  <span>Follow-up: 29 Dec 2026</span>
                  <span className="font-serif italic text-[#343A35]">Signed Electronically</span>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAE1] text-[#78927C] text-xs font-semibold mb-3">
                <FileCheck2 className="w-4 h-4" />
                <span>Standardized Clinical Documentation</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#343A35] tracking-tight leading-snug">
                Professional A4 Prescriptions with 1-Click Physical Printing
              </h2>
              <p className="text-sm sm:text-base text-[#858A83] mt-4 leading-relaxed">
                Say goodbye to unreadable doctor handwriting. Generate elegant, standardized medical
                prescriptions formatted to physical A4 paper specifications. Save, download PDF, share
                with patients via email/phone preview, or send straight to clinic printers.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  size="sm"
                  icon={Printer}
                  onClick={() => navigate('/doctor/prescriptions')}
                >
                  Test Prescription Designer
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QR-Based Patient Records Section */}
      <section id="qr-records" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAE1] text-[#78927C] text-xs font-semibold mb-3">
                <QrCode className="w-4 h-4" />
                <span>Contactless Health ID</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold text-[#343A35] tracking-tight leading-snug">
                Instant Patient Identification with Secure QR Codes
              </h2>
              <p className="text-sm sm:text-base text-[#858A83] mt-4 leading-relaxed">
                Every patient receives an individual, encrypted QR identifier. Doctors and receptionists
                simply scan the patient's card or phone screen to immediately retrieve full past visit notes,
                known allergies, and existing prescriptions without manual searches.
              </p>
              <div className="mt-6 flex items-center gap-4">
                <Button
                  variant="champagne"
                  size="sm"
                  icon={QrCode}
                  onClick={() => navigate('/doctor/qr-scanner')}
                >
                  Open QR Scanner
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/patient/my-qr-code')}
                >
                  View Patient QR Card
                </Button>
              </div>
            </div>

            <div className="card-clean p-8 bg-white text-center shadow-soft-lg flex flex-col items-center">
              <div className="p-4 bg-[#F7F6F0] rounded-2xl border border-[#E8E7DF] inline-block shadow-inner mb-4">
                <div className="w-36 h-36 bg-white rounded-xl p-3 flex items-center justify-center border border-[#E8E7DF]">
                  <QrCode className="w-28 h-28 text-[#343A35]" />
                </div>
              </div>
              <h4 className="font-bold text-base text-[#343A35]">Patient Health Card QR</h4>
              <p className="text-xs text-[#858A83] mt-1">PAT-4081 • Aarav Patel</p>
              <p className="text-[11px] text-[#78927C] mt-2 font-medium">
                Encrypted Patient ID Reference (No exposed PII)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Lab Report Management Section */}
      <section className="py-20 bg-[#E5EAE1]/30 border-t border-[#E8E7DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAE1] text-[#78927C] text-xs font-semibold mb-3">
              <FlaskConical className="w-4 h-4" />
              <span>Integrated Diagnostics</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#343A35] tracking-tight">
              Diagnostic Lab & Pathology Records in One Click
            </h2>
            <p className="text-sm text-[#858A83] mt-2">
              Front desk attaches pathology and radiology PDFs directly to patient profiles. Doctors
              review test results during live consultation, and patients access them immediately on their mobile portal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card-clean p-6 bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mb-4">
                <FlaskConical className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#343A35]">Biochemistry & Hematology</h4>
              <p className="text-xs text-[#858A83] mt-1.5">
                HbA1c, CBC, Lipid Profiles, Liver & Kidney Function Panels with highlight ranges.
              </p>
            </div>
            <div className="card-clean p-6 bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center mb-4">
                <Activity className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#343A35]">Cardiac Diagnostics</h4>
              <p className="text-xs text-[#858A83] mt-1.5">
                12-Lead ECG strips, 2D Echocardiograms, and Ambulatory BP trend reports.
              </p>
            </div>
            <div className="card-clean p-6 bg-white">
              <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center mb-4">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#343A35]">Instant Patient Notification</h4>
              <p className="text-xs text-[#858A83] mt-1.5">
                Patients receive immediate portal alerts as soon as new lab findings are uploaded.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#343A35] text-white border-t border-[#4b534d] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-[#4b534d]">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#78927C] flex items-center justify-center text-white font-bold text-sm">
                  C+
                </div>
                <span className="font-bold text-lg text-white">
                  Clinic<span className="text-[#D6B77A]">OS</span>
                </span>
              </div>
              <p className="text-xs text-[#858A83] leading-relaxed">
                Premium Multi-Portal Healthcare Operating System designed for modern clinics and hospitals.
              </p>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#D6B77A] mb-3">
                Quick Access
              </h5>
              <ul className="space-y-2 text-xs text-[#858A83]">
                <li>
                  <button onClick={() => handleEnterPortal(ROLES.DOCTOR)} className="hover:text-white transition-colors">
                    Doctor Portal
                  </button>
                </li>
                <li>
                  <button onClick={() => handleEnterPortal(ROLES.RECEPTIONIST)} className="hover:text-white transition-colors">
                    Receptionist Desk
                  </button>
                </li>
                <li>
                  <button onClick={() => handleEnterPortal(ROLES.PATIENT)} className="hover:text-white transition-colors">
                    Patient Portal
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#D6B77A] mb-3">
                Documentation
              </h5>
              <ul className="space-y-2 text-xs text-[#858A83]">
                <li>
                  <button onClick={() => navigate('/about')} className="hover:text-white transition-colors">
                    About ClinicOS
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/doctor/prescriptions')} className="hover:text-white transition-colors">
                    A4 Prescription Specs
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/doctor/qr-scanner')} className="hover:text-white transition-colors">
                    QR Architecture
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#D6B77A] mb-3">
                Clinical Safety
              </h5>
              <p className="text-xs text-[#858A83] leading-relaxed">
                Role-based access separation ensures front desk staff cannot edit medical diagnoses or doctor prescriptions.
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#858A83] gap-3">
            <p>© {new Date().getFullYear()} ClinicOS Healthcare Systems. All rights reserved.</p>
            <p className="text-[11px] text-[#858A83]">Designed for Doctors, Front Desks & Patients across India</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
