import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Stethoscope, Mail, Lock, KeyRound, ArrowRight } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { ROLES } from '../../utils/constants';

const DoctorLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [authMode, setAuthMode] = useState('password'); // 'password' or 'otp'
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (authMode === 'otp') {
        await authService.sendOtp({
          identifier: data.email,
          role: ROLES.DOCTOR,
          purpose: 'DoctorLogin',
        });
        toast.success('If an account exists, a verification OTP has been sent.');
        navigate('/otp-verification', {
          state: { email: data.email, role: ROLES.DOCTOR, purpose: 'DoctorLogin' },
        });
        return;
      }
      const res = await authService.loginDoctor(data);
      login(res.user.role, res.user, res.clinic);
      toast.success('Doctor signed in successfully!');
      navigate('/doctor/dashboard');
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
          <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
            Physician Access
          </span>
          <h2 className="text-2xl font-bold text-[#343A35] mt-2">Doctor Portal Login</h2>
          <p className="text-xs text-[#858A83] mt-1">Sign in to manage OPD queue & consultations</p>
        </div>

        {/* Tab switch for Password vs OTP */}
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
            Email OTP
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Doctor Email"
            type="email"
            icon={Mail}
            placeholder="dr.name@clinic.com"
            required
            {...register('email', { required: 'Email address is required' })}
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            {authMode === 'password' ? 'Sign In to Doctor Portal' : 'Send Verification OTP'}
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-center space-y-2 text-xs text-[#858A83]">
          <div>
            New to ClinicOS?{' '}
            <Link to="/doctor/register" className="text-[#78927C] font-semibold hover:underline">
              Register Clinic
            </Link>
          </div>
          <div className="flex items-center justify-center gap-3 text-[11px]">
            <Link to="/receptionist/login" className="text-[#858A83] hover:text-[#78927C] hover:underline">
              Receptionist Login
            </Link>
            <span className="text-[#E8E7DF]">•</span>
            <Link to="/patient/login" className="text-[#858A83] hover:text-[#78927C] hover:underline">
              Patient Login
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

export default DoctorLogin;
