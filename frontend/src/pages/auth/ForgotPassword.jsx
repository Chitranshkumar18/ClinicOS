import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
      toast.success('Password recovery instructions sent (Preview)!');
    }, 400);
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
            Enter the email address registered with your clinic or patient account.
          </p>
        </div>

        {sent ? (
          <div className="p-4 rounded-xl bg-[#E5EAE1]/60 border border-[#78927C]/30 text-center text-xs text-[#343A35] space-y-3">
            <p className="font-semibold text-sm text-[#78927C]">Recovery Link Generated</p>
            <p>
              We've simulated a secure recovery link to <strong>{email}</strong>. Check your inbox to
              reset your credentials.
            </p>
            <Button variant="outline" size="sm" onClick={() => setSent(false)} className="mt-2">
              Try Another Email
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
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
