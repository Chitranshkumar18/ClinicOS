import React, { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, RotateCw } from 'lucide-react';

const MyQRCode = () => {
  const { currentUser } = useAuth();
  const [qrToken, setQrToken] = useState('');
  const [loading, setLoading] = useState(false);

  const generateToken = async () => {
    try {
      setLoading(true);
      const res = await api.post('/qr/generate');
      setQrToken(res.data?.data?.qrToken || '');
      toast.success('Encrypted QR health token generated (valid for 5 minutes)');
    } catch (err) {
      toast.error(err.message || 'Unable to generate QR token');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateToken();
  }, []);

  const qrValue = qrToken ? JSON.stringify({ qrToken }) : '';

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Patient Health Card QR"
        description="Time-limited encrypted QR identifier for instant clinic check-in and medical record access."
      />

      <div className="max-w-xl mx-auto space-y-6">
        <div className="card-clean p-8 bg-white text-center border-2 border-[#78927C]/30 shadow-soft-lg flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-[#E8E7DF] text-left">
            <div>
              <h3 className="text-base font-bold text-[#343A35]">ClinicOS Health Card</h3>
              <p className="text-xs text-[#858A83]">Encrypted Digital OPD Pass</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
              5-Min Token
            </span>
          </div>

          <div className="p-5 bg-[#F7F6F0] rounded-2xl border border-[#E8E7DF] inline-block my-6 shadow-inner">
            <div className="bg-white p-4 rounded-xl border border-[#E8E7DF] min-w-[200px] min-h-[200px] flex items-center justify-center">
              {qrValue ? (
                <QRCode
                  value={qrValue}
                  size={200}
                  style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                  viewBox="0 0 256 256"
                  fgColor="#343A35"
                />
              ) : (
                <span className="text-xs text-[#858A83]">Generating secure QR...</span>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-[#343A35]">{currentUser?.name || 'Patient'}</h4>
            {currentUser?.patientId && (
              <p className="text-xs font-mono font-bold text-[#78927C] mt-0.5">
                Patient ID: {currentUser.patientId}
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[#E8E7DF] w-full flex justify-center">
            <Button
              variant="primary"
              size="md"
              icon={RotateCw}
              loading={loading}
              onClick={generateToken}
            >
              Regenerate QR Token
            </Button>
          </div>
        </div>

        <div className="card-clean p-6 bg-[#E5EAE1]/30 border border-[#E8E7DF] space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#343A35]">
            <ShieldCheck className="w-5 h-5 text-[#78927C]" />
            <span>Secure Medical Record Access Standard</span>
          </div>
          <ul className="space-y-2 text-xs text-[#858A83] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78927C] shrink-0 mt-1.5" />
              <span>
                <strong>Zero PII Exposure:</strong> This QR code encodes only a short-lived random token and never exposes medical records publicly.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MyQRCode;
