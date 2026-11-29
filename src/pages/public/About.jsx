import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Stethoscope, Building2, HeartPulse, CheckCircle2, ArrowLeft } from 'lucide-react';
import Button from '../../components/common/Button';

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate('/')} className="mb-6">
          Back to Homepage
        </Button>

        <div className="card-clean p-8 sm:p-12 bg-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5EAE1] text-[#78927C] text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>Architecture & Clinical Philosophy</span>
          </div>

          <h1 className="text-3xl font-extrabold text-[#343A35] tracking-tight">
            About ClinicOS Healthcare Platform
          </h1>

          <p className="mt-4 text-sm text-[#858A83] leading-relaxed">
            ClinicOS is engineered to streamline outpatient department (OPD) workflows across multi-speciality
            clinics, polyclinics, and day-care hospitals. By uniting clinical documentation, front-desk
            triage, sequential queue tokens, and patient empowerment under one roof, we eliminate administrative
            delays and focus time where it matters most: clinical diagnosis and patient recovery.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#E8E7DF]">
            <div className="p-4 rounded-xl bg-[#F7F6F0]">
              <Stethoscope className="w-6 h-6 text-[#78927C] mb-2" />
              <h4 className="font-bold text-sm text-[#343A35]">For Doctors</h4>
              <p className="text-xs text-[#858A83] mt-1">
                Frictionless A4 prescription authoring, one-click past history recall via camera QR scanning, and revenue metrics.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7F6F0]">
              <Building2 className="w-6 h-6 text-[#D6B77A] mb-2" />
              <h4 className="font-bold text-sm text-[#343A35]">For Receptionists</h4>
              <p className="text-xs text-[#858A83] mt-1">
                Rapid walk-in registration, live token distribution (01, 02..), diagnostic report uploads, and invoice generation.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F7F6F0]">
              <HeartPulse className="w-6 h-6 text-[#6E9878] mb-2" />
              <h4 className="font-bold text-sm text-[#343A35]">For Patients</h4>
              <p className="text-xs text-[#858A83] mt-1">
                Digital health card QR, live waiting time estimations, appointment bookings, and continuous access to digital prescriptions.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#E8E7DF] flex justify-between items-center">
            <p className="text-xs text-[#858A83]">Built with React.js, Tailwind CSS & Vite</p>
            <Button variant="primary" size="sm" onClick={() => navigate('/doctor/dashboard')}>
              Launch Application
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
