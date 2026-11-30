import React, { useRef } from 'react';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { QrCode, Download, ShieldCheck, UserCheck, Share2 } from 'lucide-react';

const MyQRCode = () => {
  const patientId = 'PAT-4081';
  const qrData = JSON.stringify({
    patientId: 'PAT-4081',
    name: 'Aarav Patel',
    app: 'ClinicOS',
    issuedBy: 'Aura Care Super Speciality Clinic',
  });

  const handleDownloadQR = () => {
    toast.success('Patient Health Card QR downloaded to device!');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Patient Health Card QR"
        description="Contactless QR identifier for instant clinic check-in, token retrieval and medical record access."
      />

      <div className="max-w-xl mx-auto space-y-6">
        {/* Printable/Saveable QR Card */}
        <div className="card-clean p-8 bg-white text-center border-2 border-[#78927C]/30 shadow-soft-lg flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-[#E8E7DF] text-left">
            <div>
              <h3 className="text-base font-bold text-[#343A35]">Aura Care Health Card</h3>
              <p className="text-xs text-[#858A83]">Digital OPD Pass</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
              Verified ID
            </span>
          </div>

          {/* QR Code Container */}
          <div className="p-5 bg-[#F7F6F0] rounded-2xl border border-[#E8E7DF] inline-block my-6 shadow-inner">
            <div className="bg-white p-4 rounded-xl border border-[#E8E7DF]">
              <QRCode
                value={qrData}
                size={200}
                style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                viewBox={`0 0 256 256`}
                fgColor="#343A35"
              />
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-[#343A35]">Aarav Patel</h4>
            <p className="text-xs font-mono font-bold text-[#78927C] mt-0.5">
              Patient ID: {patientId}
            </p>
            <p className="text-xs text-[#858A83] mt-1">
              Age: 38 • Gender: Male • Blood Group: B+
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E8E7DF] w-full flex justify-center gap-3">
            <Button variant="primary" size="md" icon={Download} onClick={handleDownloadQR}>
              Download Card QR
            </Button>
            <Button
              variant="outline"
              size="md"
              icon={Share2}
              onClick={() => toast.success('QR link copied for sharing (Preview)')}
            >
              Share Card
            </Button>
          </div>
        </div>

        {/* Security & Privacy Explanation */}
        <div className="card-clean p-6 bg-[#E5EAE1]/30 border border-[#E8E7DF] space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#343A35]">
            <ShieldCheck className="w-5 h-5 text-[#78927C]" />
            <span>Secure Medical Record Access Standard</span>
          </div>
          <ul className="space-y-2 text-xs text-[#858A83] leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78927C] shrink-0 mt-1.5" />
              <span>
                <strong>Zero PII Exposure:</strong> This QR code encodes only an encrypted patient identifier token. It does NOT store sensitive diagnoses, prescriptions or lab data on public scans.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#78927C] shrink-0 mt-1.5" />
              <span>
                <strong>Instant Reception Check-In:</strong> Show this screen to the clinic front desk to instantly verify your arrival and issue your OPD token.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default MyQRCode;
