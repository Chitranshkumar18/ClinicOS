import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HeartPulse, User, Mail, Phone, Lock, Calendar, ArrowRight } from 'lucide-react';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { ROLES } from '../../utils/constants';

const PatientRegister = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      gender: 'Male',
      age: '',
      email: '',
      mobile: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const res = await authService.registerPatient(data);
      toast.success('Patient account registered successfully!');
      login(res.user.role, res.user);
      navigate('/patient/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-6 sm:p-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center mx-auto mb-3">
            <HeartPulse className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E9878] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
            Patient Portal
          </span>
          <h2 className="text-2xl font-bold text-[#343A35] mt-2">Create Patient Account</h2>
          <p className="text-xs text-[#858A83] mt-1">
            Access appointments, digital health card QR, and prescriptions
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Full Name"
            icon={User}
            placeholder="e.g. Aarav Patel"
            required
            {...register('name', { required: 'Name is required' })}
            error={errors.name?.message}
          />

          <div className="grid grid-cols-2 gap-3">
            <Dropdown
              label="Gender"
              options={['Male', 'Female', 'Other']}
              required
              {...register('gender', { required: 'Select gender' })}
              error={errors.gender?.message}
            />
            <Input
              label="Age (Years)"
              type="number"
              placeholder="e.g. 38"
              required
              {...register('age', { required: 'Age is required', min: 1, max: 120 })}
              error={errors.age?.message}
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            placeholder="patient@email.com"
            required
            {...register('email', { required: 'Valid email is required' })}
            error={errors.email?.message}
          />

          <Input
            label="Mobile Number"
            type="tel"
            icon={Phone}
            placeholder="+91 98765 43210"
            required
            {...register('mobile', { required: 'Mobile number is required' })}
            error={errors.mobile?.message}
          />

          <Input
            label="Password"
            type="password"
            icon={Lock}
            placeholder="Min 8 chars with upper, lower, number & symbol"
            required
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,64}$/,
                message: 'Include uppercase, lowercase, number, and special character',
              },
            })}
            error={errors.password?.message}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            loading={loading}
            icon={ArrowRight}
            iconPosition="right"
          >
            Register & Open Patient Portal
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-center space-y-2 text-xs text-[#858A83]">
          <div>
            Already registered?{' '}
            <Link to="/patient/login" className="text-[#78927C] font-semibold hover:underline">
              Sign In
            </Link>
          </div>
          <div className="flex items-center justify-center gap-3 text-[11px]">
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

export default PatientRegister;
