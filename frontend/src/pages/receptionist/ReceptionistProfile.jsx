import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { Building2, Mail, Phone, Clock, KeyRound, ShieldCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

const ReceptionistProfile = () => {
  const { receptionistAccess } = useClinic();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Front Desk Terminal Profile"
        description="Active reception desk station details, clinic shifts and authorization code."
      />

      <div className="card-clean p-6 bg-white space-y-6 max-w-2xl">
        <div className="flex items-center gap-4 pb-6 border-b border-[#E8E7DF]">
          <div className="w-14 h-14 rounded-2xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center font-bold text-xl">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#343A35]">Reception Desk #01</h3>
            <p className="text-xs text-[#858A83]">Aura Care Super Speciality Clinic • Ground Floor Lounge</p>
            <span className="text-[10px] font-bold text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded mt-1 inline-block">
              Shift: Morning OPD (08:30 AM - 04:30 PM)
            </span>
          </div>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-2 border-b border-[#E8E7DF]">
            <span className="text-[#858A83]">Station Terminal ID:</span>
            <span className="font-mono font-bold text-[#343A35]">TERM-BLR-01</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E8E7DF]">
            <span className="text-[#858A83]">Current Authorization Code:</span>
            <span className="font-mono font-bold text-[#78927C]">{receptionistAccess.code}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E8E7DF]">
            <span className="text-[#858A83]">Code Expiry Date:</span>
            <span className="font-semibold text-[#343A35]">
              {receptionistAccess.expiryDate} ({receptionistAccess.daysRemaining} days remaining)
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#E8E7DF]">
            <span className="text-[#858A83]">Front Desk Contact:</span>
            <span className="font-medium text-[#343A35]">+91 98230 45812</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#E5EAE1]/40 border border-[#E8E7DF] text-xs text-[#858A83] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#78927C] shrink-0" />
          <span>
            This terminal is authorized for appointment triage and billing only. Diagnosis and clinical
            prescriptions are locked to doctor suites.
          </span>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistProfile;
