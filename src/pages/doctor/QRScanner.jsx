import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { patientService } from '../../services/patientService';
import {
  QrCode,
  Camera,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  User,
  Stethoscope,
  History,
  RotateCcw,
} from 'lucide-react';

const QRScanner = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'manual'
  const [manualCode, setManualCode] = useState('PAT-4081');
  const [scannedPatient, setScannedPatient] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  const html5QrCodeRef = useRef(null);

  const handleScanSuccess = async (decodedText) => {
    try {
      // Decode patient ID
      let id = decodedText;
      if (decodedText.startsWith('{')) {
        const parsed = JSON.parse(decodedText);
        id = parsed.patientId || id;
      }
      const pat = await patientService.getPatientById(id);
      setScannedPatient(pat);
      toast.success(`Patient card verified: ${pat.name}`);
      stopCamera();
    } catch (err) {
      toast.error('Unable to parse patient QR data');
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const qrCodeInstance = new Html5Qrcode('qr-reader-viewport');
      html5QrCodeRef.current = qrCodeInstance;

      await qrCodeInstance.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => handleScanSuccess(decodedText),
        () => {} // frame error callback
      );
      setIsScanning(true);
    } catch (err) {
      setCameraError('Camera access not available or blocked in this environment. Try manual code below.');
      setIsScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrCodeRef.current && isScanning) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch (e) {
        console.warn(e);
      }
      setIsScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    const pat = await patientService.getPatientById(manualCode.trim());
    setScannedPatient(pat);
    toast.success(`Patient identified: ${pat.name}`);
  };

  const simulateQuickScan = async (patientId) => {
    const pat = await patientService.getPatientById(patientId);
    setScannedPatient(pat);
    toast.success(`Simulated scan: ${pat.name}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Health Card QR Scanner"
        description="Scan patient's physical card or smartphone screen for instant electronic record access."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner Panel */}
        <div className="card-clean p-6 bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#78927C]" />
              <h3 className="text-sm font-bold text-[#343A35]">Optical Scanner</h3>
            </div>
            <div className="flex items-center gap-1.5 p-1 bg-[#F7F6F0] rounded-lg">
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('camera');
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'camera'
                    ? 'bg-white text-[#343A35] shadow-xs'
                    : 'text-[#858A83] hover:text-[#343A35]'
                }`}
              >
                Camera
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveTab('manual');
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'manual'
                    ? 'bg-white text-[#343A35] shadow-xs'
                    : 'text-[#858A83] hover:text-[#343A35]'
                }`}
              >
                Manual ID
              </button>
            </div>
          </div>

          {activeTab === 'camera' ? (
            <div className="space-y-4">
              <div
                id="qr-reader-viewport"
                className="w-full min-h-[260px] bg-[#343A35] rounded-xl overflow-hidden flex flex-col items-center justify-center text-center p-4 relative"
              >
                {!isScanning && (
                  <div className="space-y-3">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 text-white flex items-center justify-center mx-auto">
                      <Camera className="w-8 h-8 text-[#D6B77A]" />
                    </div>
                    <p className="text-xs text-white/80 max-w-xs">
                      Position patient's health QR code in front of web camera.
                    </p>
                    <Button variant="champagne" size="sm" onClick={startCamera}>
                      Start Camera Scanner
                    </Button>
                  </div>
                )}
              </div>

              {cameraError && (
                <div className="p-3 bg-[#faeeee] rounded-lg text-xs text-[#C87570] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{cameraError}</span>
                </div>
              )}

              {/* Quick simulation buttons for desktop preview testing */}
              <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-2">
                <span className="font-bold text-[#858A83] block uppercase tracking-wider text-[10px]">
                  Simulate QR Scan (Instant Preview)
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => simulateQuickScan('PAT-4081')}
                  >
                    Scan Aarav Patel (PAT-4081)
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => simulateQuickScan('PAT-4083')}
                  >
                    Scan Ramesh Kulkarni (PAT-4083)
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <Input
                label="Enter Patient Health ID"
                icon={Keyboard}
                placeholder="e.g. PAT-4081"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" size="md" className="w-full">
                Lookup Patient Record
              </Button>
            </form>
          )}
        </div>

        {/* Scan Result Preview Interface */}
        <div className="card-clean p-6 bg-white space-y-4">
          <div className="pb-3 border-b border-[#E8E7DF] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#343A35]">Scan Verification Result</h3>
            {scannedPatient && (
              <span className="flex items-center gap-1 text-xs text-[#6E9878] font-bold">
                <CheckCircle2 className="w-4 h-4" />
                Verified
              </span>
            )}
          </div>

          {scannedPatient ? (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF]">
                <div className="w-14 h-14 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-xl">
                  {scannedPatient.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#343A35]">{scannedPatient.name}</h4>
                  <p className="text-xs text-[#858A83] font-mono">
                    ID: {scannedPatient.id} • {scannedPatient.age}y / {scannedPatient.gender}
                  </p>
                  <span className="inline-block text-[11px] font-semibold text-[#78927C] bg-white px-2 py-0.5 rounded mt-1 border border-[#E8E7DF]">
                    Blood: {scannedPatient.bloodGroup}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#E8E7DF]">
                  <span className="text-[#858A83]">Phone:</span>
                  <span className="font-medium text-[#343A35]">{scannedPatient.phone}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#E8E7DF]">
                  <span className="text-[#858A83]">Registered Address:</span>
                  <span className="font-medium text-[#343A35] text-right max-w-xs truncate">
                    {scannedPatient.address}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#E8E7DF]">
                  <span className="text-[#858A83]">Known Allergies:</span>
                  <span className="font-bold text-[#C87570]">
                    {scannedPatient.allergies?.join(', ') || 'None'}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="primary"
                  size="md"
                  icon={Stethoscope}
                  className="flex-1"
                  onClick={() => navigate(`/doctor/consultation?patientId=${scannedPatient.id}`)}
                >
                  Start Consultation
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  icon={History}
                  className="flex-1"
                  onClick={() => navigate(`/doctor/patients/history?patientId=${scannedPatient.id}`)}
                >
                  View Clinical History
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-[#858A83]">
              <QrCode className="w-12 h-12 mx-auto text-[#858A83]/50 mb-3" />
              <p className="text-xs">No QR code scanned yet.</p>
              <p className="text-[11px] text-[#858A83] mt-1">
                Scan patient card or click simulate buttons on the left.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QRScanner;
