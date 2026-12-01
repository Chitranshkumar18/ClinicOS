import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, ArrowRight, RotateCw } from 'lucide-react';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { ROLES } from '../../utils/constants';

const OTPVerification = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const targetEmail = location.state?.email || '';
  const targetRole = location.state?.role || ROLES.PATIENT;
  const targetPurpose =
    location.state?.purpose ||
    (targetRole === ROLES.DOCTOR ? 'DoctorLogin' : 'PatientLogin');

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleInputChange = (val, index) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);
    if (val && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!targetEmail) {
      toast.error('Missing email or mobile target. Please restart login.');
      navigate(targetRole === ROLES.DOCTOR ? '/doctor/login' : '/patient/login');
      return;
    }

    const code = otp.join('');
    if (code.length < 6) {
      toast.error('Please enter the full 6-digit code');
      return;
    }

    try {
      setLoading(true);
      const res = await authService.verifyOtp({
        identifier: targetEmail,
        otp: code,
        role: targetRole,
        purpose: targetPurpose,
      });
      toast.success('Identity verified successfully!');
      if (res?.user) {
        login(res.user.role, res.user, res.clinic);
        navigate(`/${res.user.role}/dashboard`);
      } else {
        navigate(targetRole === ROLES.DOCTOR ? '/doctor/login' : '/patient/login');
      }
    } catch (err) {
      toast.error(err.message || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!targetEmail) {
      toast.error('Missing target email or mobile');
      return;
    }
    try {
      setResending(true);
      await authService.sendOtp({
        identifier: targetEmail,
        role: targetRole,
        purpose: targetPurpose,
      });
      toast.success('If eligible, a new verification code has been sent.');
    } catch (err) {
      toast.error(err.message || 'Unable to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-6 sm:p-10 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-3">
          <KeyRound className="w-6 h-6" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
          Two-Step Verification
        </span>
        <h2 className="text-2xl font-bold text-[#343A35] mt-2">Enter Verification Code</h2>
        <p className="text-xs text-[#858A83] mt-1.5 leading-relaxed">
          Enter the 6-digit passcode sent to <br />
          <strong className="text-[#343A35]">{targetEmail || 'your registered contact'}</strong>
        </p>

        <form onSubmit={handleVerify} className="mt-6">
          <div className="flex justify-center gap-2 sm:gap-3 mb-6">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-${idx}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInputChange(e.target.value, idx)}
                className="w-11 h-12 text-center text-lg font-bold font-mono text-[#343A35] bg-[#F7F6F0] border border-[#E8E7DF] rounded-xl focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C] focus:outline-none transition-colors"
              />
            ))}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            Verify & Continue to Portal
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] space-y-2 text-xs text-[#858A83]">
          <div className="flex items-center justify-center gap-2">
            <span>Didn&apos;t receive the code?</span>
            <button
              type="button"
              disabled={resending}
              onClick={handleResend}
              className="text-[#78927C] font-semibold hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              <RotateCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} /> Resend
            </button>
          </div>
          <div>
            <Link
              to={targetRole === ROLES.DOCTOR ? '/doctor/login' : '/patient/login'}
              className="text-[11px] text-[#858A83] hover:text-[#343A35] hover:underline"
            >
              ← Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;
