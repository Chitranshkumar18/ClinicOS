import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Building2, Mail, KeyRound, ShieldCheck, ArrowRight } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { ROLES } from '../../utils/constants';
import { isValidEmail, isValidPin } from '../../utils/validators';

const ReceptionistLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      clinicEmail: 'care@auraclinic.in',
      accessCode: '849201',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const res = await authService.loginReceptionist({
        clinicEmail: data.clinicEmail.trim(),
        accessCode: data.accessCode,
      });
      login(ROLES.RECEPTIONIST, res.user);
      toast.success('Front desk signed in with 6-digit access code!');
      navigate('/receptionist/dashboard');
    } catch (err) {
      toast.error(err.message || 'Login error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-6 sm:p-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center mx-auto mb-3">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#fbf4e8] text-[#9a7332]">
            Front Desk Sign In
          </span>
          <h2 className="text-2xl font-bold text-[#343A35] mt-2">Receptionist Portal Login</h2>
          <p className="text-xs text-[#858A83] mt-1">
            Enter your clinic email &amp; 6-digit access code from the doctor portal
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Doctor / Clinic Registered Email"
            type="email"
            icon={Mail}
            placeholder="care@auraclinic.in"
            required
            {...register('clinicEmail', {
              required: 'Doctor or clinic email is required',
              validate: (value) =>
                isValidEmail(value.trim()) || 'Enter a valid registered email address',
            })}
            error={errors.clinicEmail?.message}
          />

          <Input
            label="Six-Digit Receptionist Access Code"
            type="password"
            icon={KeyRound}
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            placeholder="Enter 6-digit numeric code"
            helperText="Code generated from Doctor Portal (valid for 5 days)"
            required
            {...register('accessCode', {
              required: '6-digit access code is required',
              validate: (value) =>
                isValidPin(value) || 'Access code must contain exactly 6 numeric digits',
            })}
            error={errors.accessCode?.message}
          />

          <Button
            type="submit"
            variant="champagne"
            size="lg"
            className="w-full mt-2"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            Sign In to Reception Desk
          </Button>
        </form>

        <div className="mt-5 p-3 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF] flex items-start gap-2.5 text-[11px] text-[#858A83]">
          <ShieldCheck className="w-4 h-4 text-[#78927C] shrink-0 mt-0.5" />
          <span>
            Receptionist access is clinic-authorized only. Ask your doctor to generate a rotating
            6-digit code in the Doctor Portal.
          </span>
        </div>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-center space-y-2 text-xs text-[#858A83]">
          <div className="flex items-center justify-center gap-4">
            <Link to="/doctor/login" className="text-[#78927C] font-semibold hover:underline">
              Doctor Login
            </Link>
            <span className="text-[#E8E7DF]">•</span>
            <Link to="/patient/login" className="text-[#78927C] font-semibold hover:underline">
              Patient Login
            </Link>
          </div>
          <div>
            <Link to="/" className="text-[11px] text-[#858A83] hover:text-[#343A35] hover:underline">
              ← Back to ClinicOS Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistLogin;
