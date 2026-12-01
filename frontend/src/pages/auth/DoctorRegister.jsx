import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Stethoscope, Building2, Award, Mail, Phone, Lock, MapPin, ArrowRight } from 'lucide-react';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import { SPECIALIZATIONS, ROLES } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const DoctorRegister = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      clinicName: '',
      doctorName: '',
      regNo: '',
      specialization: SPECIALIZATIONS[0],
      clinicAddress: '',
      email: '',
      mobile: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const res = await authService.registerDoctor(data);
      toast.success('Doctor account registered successfully!');
      login(res.user.role, res.user, res.clinic);
      navigate('/doctor/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-6 sm:p-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-3">
            <Stethoscope className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
            Doctor Onboarding
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#343A35] mt-2">
            Register Your Medical Practice
          </h2>
          <p className="text-xs text-[#858A83] mt-1">
            Fill in your clinic and medical council credentials to set up ClinicOS.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Doctor Full Name"
              icon={Stethoscope}
              placeholder="e.g. Dr. Rajesh Sharma"
              required
              {...register('doctorName', { required: 'Doctor name is required' })}
              error={errors.doctorName?.message}
            />
            <Input
              label="Medical Reg Number (MCI / State)"
              icon={Award}
              placeholder="e.g. MCI-2015-12345"
              required
              {...register('regNo', { required: 'Registration number is required' })}
              error={errors.regNo?.message}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Clinic / Hospital Name"
              icon={Building2}
              placeholder="e.g. Apollo Family Care"
              required
              {...register('clinicName', { required: 'Clinic name is required' })}
              error={errors.clinicName?.message}
            />
            <Dropdown
              label="Specialization"
              options={SPECIALIZATIONS}
              required
              {...register('specialization', { required: 'Select a specialization' })}
              error={errors.specialization?.message}
            />
          </div>

          <Input
            label="Clinic Full Address"
            icon={MapPin}
            placeholder="Street address, Area, City & PIN code"
            required
            {...register('clinicAddress', { required: 'Clinic address is required' })}
            error={errors.clinicAddress?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Professional Email"
              type="email"
              icon={Mail}
              placeholder="doctor@clinic.com"
              required
              {...register('email', { required: 'Valid email is required' })}
              error={errors.email?.message}
            />
            <Input
              label="Mobile Number (India)"
              type="tel"
              icon={Phone}
              placeholder="+91 98765 43210"
              required
              {...register('mobile', { required: 'Mobile number is required' })}
              error={errors.mobile?.message}
            />
          </div>

          <Input
            label="Create Password"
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

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              loading={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              Complete Registration & Enter
            </Button>
          </div>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-center space-y-2 text-xs text-[#858A83]">
          <div>
            Already have an account?{' '}
            <Link to="/doctor/login" className="text-[#78927C] font-semibold hover:underline">
              Sign in as Doctor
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

export default DoctorRegister;
