import React, { useState } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { useClinic } from '../../context/ClinicContext';
import {
  KeyRound,
  ShieldCheck,
  RotateCw,
  Clock,
  Calendar,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';

const ReceptionistAccess = () => {
  const { receptionistAccess, generateNewAccessCode } = useClinic();
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const code = generateNewAccessCode();
    toast.success(`Generated new 6-digit access code: ${code}`);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(receptionistAccess.code);
    setCopied(true);
    toast.success('Access code copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Receptionist Access Codes"
        description="Issue rotating 6-digit PIN credentials to front desk staff. Valid for exactly 5 days."
      />

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Protected Look Access Card */}
        <div className="card-clean p-8 bg-white border-2 border-[#78927C]/30 shadow-soft-lg text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#E5EAE1] text-[#78927C] text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            Active Token PIN
          </div>

          <div className="w-14 h-14 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-4 shadow-sm">
            <KeyRound className="w-7 h-7" />
          </div>

          <h3 className="text-sm font-bold uppercase tracking-wider text-[#858A83]">
            Current Front Desk Passcode
          </h3>

          <div className="my-5 flex items-center justify-center gap-3">
            <div className="px-6 py-3 bg-[#F7F6F0] border border-[#E8E7DF] rounded-2xl tracking-[0.4em] font-mono font-black text-3xl sm:text-4xl text-[#343A35] shadow-inner">
              {receptionistAccess.code}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="p-3 rounded-xl border border-[#E8E7DF] hover:bg-[#E5EAE1] text-[#343A35] transition-colors"
              title="Copy code"
            >
              {copied ? (
                <Check className="w-5 h-5 text-[#6E9878]" />
              ) : (
                <Copy className="w-5 h-5 text-[#858A83]" />
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-xs py-3 border-y border-[#E8E7DF] mb-6">
            <div className="text-left">
              <span className="text-[10px] text-[#858A83] block uppercase font-bold">Expires On</span>
              <span className="font-semibold text-[#343A35]">{receptionistAccess.expiryDate}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#858A83] block uppercase font-bold">Validity</span>
              <span className="font-semibold text-[#78927C]">
                {receptionistAccess.daysRemaining} Days Remaining
              </span>
            </div>
          </div>

          <div className="flex justify-center">
            <Button
              variant="primary"
              size="md"
              icon={RotateCw}
              onClick={handleGenerate}
            >
              Generate New 6-Digit Code
            </Button>
          </div>
        </div>

        {/* Security Policy Information Card */}
        <div className="card-clean p-6 bg-[#E5EAE1]/30 border border-[#E8E7DF] space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#343A35]">
            <ShieldCheck className="w-5 h-5 text-[#78927C]" />
            <span>Security Architecture & Front Desk Boundary</span>
          </div>
          <ul className="space-y-2 text-xs text-[#858A83] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78927C] shrink-0 mt-1.5" />
              <span>
                <strong>5-Day Auto Expiration:</strong> Generated access codes expire automatically after 5 days to prevent unauthorized persistent logins.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78927C] shrink-0 mt-1.5" />
              <span>
                <strong>Zero Medical Record Access:</strong> Staff logging in with this code have front desk privileges (appointments, tokens, lab report attachments, billing) but are strictly prohibited from viewing or editing diagnosis notes and prescriptions.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistAccess;
