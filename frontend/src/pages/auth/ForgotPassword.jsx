import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft, Send, Lock, KeyRound, CheckCircle2 } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { authService } from '../../services/authService';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlToken = searchParams.get('token') || '';
  const urlEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(urlEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [sent, setSent] = useState(Boolean(urlToken));
  const [resetDone, setResetDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    try {
      setLoading(true);
      await authService.forgotPassword({ email });
      setSent(true);
      toast.success('If an account exists, password reset instructions have been sent.');
    } catch (err) {
      toast.error(err.message || 'Unable to process password reset request');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!urlToken && !/^\d{6}$/.test(otp)) {
      toast.error('Please enter the 6-digit reset code');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await authService.resetPassword({
        email,
        otp: urlToken ? undefined : otp,
        token: urlToken || undefined,
        newPassword,
      });
      setResetDone(true);
      toast.success('Password reset successfully! Please sign in.');
    } catch (err) {
      toast.error(err.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F0] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-2xl border border-[#E8E7DF] shadow-soft-lg p-6 sm:p-10">
        <Button
          variant="ghost"
          size="sm"
          icon={ArrowLeft}
          onClick={() => navigate(-1)}
          className="mb-4 -ml-2"
        >
          Back
        </Button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-3">
            <Mail className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-[#343A35]">Reset Your Password</h2>
          <p className="text-xs text-[#858A83] mt-1">
            {sent
              ? 'Enter your reset code and choose a strong new password.'
              : 'Enter the email address registered with your clinic or patient account.'}
          </p>
        </div>

        {resetDone ? (
          <div className="p-5 rounded-xl bg-[#E5EAE1]/60 border border-[#78927C]/30 text-center text-xs text-[#343A35] space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[#6E9878] mx-auto" />
            <p className="font-semibold text-sm text-[#343A35]">Password Updated</p>
            <p className="text-[#858A83]">
              Your password has been updated and all previous sessions have been signed out.
            </p>
            <div className="flex gap-2 justify-center pt-1">
              <Button variant="primary" size="sm" onClick={() => navigate('/doctor/login')}>
                Doctor Login
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/patient/login')}>
                Patient Login
              </Button>
            </div>
          </div>
        ) : sent ? (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <Input
              label="Registered Email"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {!urlToken && (
              <Input
                label="6-Digit Reset Code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                icon={KeyRound}
                placeholder="Enter 6-digit code from email"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            )}
            <Input
              label="New Password"
              type="password"
              icon={Lock}
              placeholder="Min 8 chars with upper, lower, number & symbol"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              icon={Lock}
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              loading={loading}
            >
              Reset Password
            </Button>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="w-full text-center text-xs text-[#78927C] font-medium hover:underline"
            >
              Request another reset email
            </button>
          </form>
        ) : (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <Input
              label="Registered Email"
              type="email"
              icon={Mail}
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              loading={loading}
              icon={Send}
              iconPosition="right"
            >
              Send Password Reset Link
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
