import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HeartPulse, Mail, Lock, Building2, KeyRound, ArrowRight } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { ROLES } from '../../utils/constants';
import { isValidEmail, isValidPin } from '../../utils/validators';

const PatientLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [authMode, setAuthMode] = useState('password'); // 'password' or 'otp'
  const [loading, setLoading] = useState(false);

  // Quick Receptionist Code Login Modal / Toggle
  const [isReceptionistLogin, setIsReceptionistLogin] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      clinicEmail: '',
      accessCode: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (isReceptionistLogin) {
        const res = await authService.loginReceptionist({
          clinicEmail: data.clinicEmail,
          accessCode: data.accessCode,
        });
        login(res.user.role, res.user, res.clinic);
        toast.success('Front desk signed in with 6-digit access code!');
        navigate('/receptionist/dashboard');
        return;
      }

      if (authMode === 'otp') {
        await authService.sendOtp({
          identifier: data.email,
          role: ROLES.PATIENT,
          purpose: 'PatientLogin',
        });
        toast.success('If an account exists, a verification OTP has been sent.');
        navigate('/otp-verification', {
          state: { email: data.email, role: ROLES.PATIENT, purpose: 'PatientLogin' },
        });
        return;
      }

      const res = await authService.loginPatient(data);
      login(res.user.role, res.user);
      toast.success('Patient signed in successfully!');
      navigate('/patient/dashboard');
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
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${
              isReceptionistLogin
                ? 'bg-[#fbf4e8] text-[#D6B77A]'
                : 'bg-[#E5EAE1] text-[#6E9878]'
            }`}
          >
            {isReceptionistLogin ? (
              <Building2 className="w-6 h-6" />
            ) : (
              <HeartPulse className="w-6 h-6" />
            )}
          </div>
          <span
            className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              isReceptionistLogin
                ? 'bg-[#fbf4e8] text-[#9a7332]'
                : 'bg-[#E5EAE1] text-[#52775b]'
            }`}
          >
            {isReceptionistLogin ? 'Front Desk Sign In' : 'Patient Care Portal'}
          </span>
          <h2 className="text-2xl font-bold text-[#343A35] mt-2">
            {isReceptionistLogin ? 'Receptionist Code Access' : 'Patient Login'}
          </h2>
          <p className="text-xs text-[#858A83] mt-1">
            {isReceptionistLogin
              ? 'Enter clinic email & 6-digit access PIN from doctor portal'
              : 'Sign in to view your token, QR card & prescriptions'}
          </p>
        </div>

        {/* Tab switch for Receptionist vs Patient */}
        <div className="flex justify-center mb-5">
          <button
            type="button"
            onClick={() => setIsReceptionistLogin(!isReceptionistLogin)}
            className="text-xs font-semibold text-[#78927C] hover:underline flex items-center gap-1.5"
          >
            {isReceptionistLogin
              ? '← Switch to Patient Login'
              : 'Front Desk Staff? Sign in with Access Code →'}
          </button>
        </div>

        {!isReceptionistLogin && (
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F7F6F0] rounded-xl mb-6 border border-[#E8E7DF]">
            <button
              type="button"
              onClick={() => setAuthMode('password')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'password'
                  ? 'bg-white text-[#343A35] shadow-xs'
                  : 'text-[#858A83] hover:text-[#343A35]'
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMode('otp')}
              className={`py-1.5 text-xs font-semibold rounded-lg transition-all ${
                authMode === 'otp'
                  ? 'bg-white text-[#343A35] shadow-xs'
                  : 'text-[#858A83] hover:text-[#343A35]'
              }`}
            >
              Email / Mobile OTP
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {isReceptionistLogin ? (
            <>
              <Input
                label="Doctor / Clinic Email"
                type="email"
                icon={Mail}
                placeholder="care@auraclinic.in"
                required
                {...register('clinicEmail', {
                  required: 'Clinic email is required',
                  validate: (value) =>
                    !isReceptionistLogin ||
                    isValidEmail(value.trim()) ||
                    'Enter a valid registered clinic email',
                })}
                error={errors.clinicEmail?.message}
              />
              <Input
                label="Six-Digit Access Code"
                type="password"
                icon={KeyRound}
                inputMode="numeric"
                placeholder="e.g. 849201"
                maxLength={6}
                autoComplete="one-time-code"
                helperText="Code generated from Doctor Portal (valid for 5 days)"
                required
                {...register('accessCode', {
                  required: '6-digit code is required',
                  validate: (value) =>
                    !isReceptionistLogin ||
                    isValidPin(value) ||
                    'Access code must contain exactly 6 numeric digits',
                })}
                error={errors.accessCode?.message}
              />
            </>
          ) : (
            <>
              <Input
                label="Patient Email or Mobile"
                type="text"
                icon={Mail}
                placeholder="patient@email.com or 9820144552"
                required
                {...register('email', { required: 'Contact detail is required' })}
                error={errors.email?.message}
              />

              {authMode === 'password' && (
                <div>
                  <Input
                    label="Password"
                    type="password"
                    icon={Lock}
                    placeholder="Enter password"
                    required
                    {...register('password', { required: 'Password is required' })}
                    error={errors.password?.message}
                  />
                  <div className="flex justify-end mt-1.5">
                    <Link
                      to="/forgot-password"
                      className="text-[11px] text-[#78927C] hover:underline font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}

          <Button
            type="submit"
            variant={isReceptionistLogin ? 'champagne' : 'primary'}
            size="lg"
            className="w-full mt-2"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            {isReceptionistLogin
              ? 'Authorize Front Desk'
              : authMode === 'password'
              ? 'Sign In to Patient Portal'
              : 'Send Verification OTP'}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-center space-y-2 text-xs text-[#858A83]">
          {!isReceptionistLogin && (
            <div>
              New patient?{' '}
              <Link to="/patient/register" className="text-[#78927C] font-semibold hover:underline">
                Create an Account
              </Link>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
            <Link to="/doctor/login" className="text-[#858A83] hover:text-[#78927C] hover:underline">
              Doctor Login
            </Link>
            <span className="text-[#E8E7DF]">•</span>
            <Link to="/receptionist/login" className="text-[#858A83] hover:text-[#78927C] hover:underline">
              Receptionist Login
            </Link>
            <span className="text-[#E8E7DF]">•</span>
            <Link to="/" className="text-[#858A83] hover:text-[#343A35] hover:underline">
              Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;
