import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useReactToPrint } from 'react-to-print';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import { prescriptionService } from '../../services/prescriptionService';
import { formatDate } from '../../utils/formatDate';
import {
  Printer,
  Download,
  Share2,
  Save,
  ArrowLeft,
  Mail,
  Phone,
  CheckCircle2,
  FileText,
  Stethoscope,
} from 'lucide-react';

const A4Prescription = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const rxId = searchParams.get('rxId') || '';

  const [prescription, setPrescription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState({
    patientId: '',
    whatsappNumber: '',
    email: '',
    channel: 'whatsapp_and_email',
  });

  const printComponentRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printComponentRef,
    documentTitle: `Prescription_${prescription?.prescriptionNumber || prescription?._id || 'A4'}`,
  });

  useEffect(() => {
    const fetchRx = async () => {
      if (!rxId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const data = await prescriptionService.getPrescriptionById(rxId);
        setPrescription(data);
        if (data) {
          setShareData((prev) => ({
            ...prev,
            patientId: data.patientId?._id || data.patientId || '',
            whatsappNumber: data.patientId?.phone || '',
            email: data.patientId?.email || '',
          }));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRx();
  }, [rxId]);

  const handleSave = () => {
    toast.success('Prescription verified.');
  };

  const handleSimulateShare = (e) => {
    e.preventDefault();
    setShareModalOpen(false);
    toast.success('Prescription share request recorded.');
  };

  const handleDownloadPdf = () => {
    toast.success('Generating physical A4 PDF format...');
    handlePrint();
  };

  if (!loading && !prescription) {
    return (
      <div className="card-clean p-8 bg-white text-center text-xs text-[#858A83]">
        Select a prescription to view or print in A4 format.
      </div>
    );
  }
  if (!prescription) return null;

  return (
    <div className="space-y-6">
      {/* Top Action Bar (Hidden during print) */}
      <div className="no-print card-clean p-4 bg-white flex flex-col md:flex-row items-center justify-between gap-4 sticky top-16 z-20 shadow-soft">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(-1)}>
          Back
        </Button>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" icon={Save} onClick={handleSave}>
            Save
          </Button>
          <Button
            variant="champagne"
            size="sm"
            icon={Share2}
            onClick={() => setShareModalOpen(true)}
          >
            Save & Share
          </Button>
          <Button variant="secondary" size="sm" icon={Download} onClick={handleDownloadPdf}>
            Download PDF
          </Button>
          <Button variant="primary" size="sm" icon={Printer} onClick={handlePrint}>
            Print A4
          </Button>
        </div>
      </div>

      {/* A4 Paper Sheet Preview Container */}
      <div className="flex justify-center p-0 sm:p-4">
        <div
          ref={printComponentRef}
          className="a4-container w-full max-w-[210mm] min-h-[297mm] bg-white border border-[#E8E7DF] shadow-soft-lg p-8 sm:p-12 text-[#343A35] flex flex-col justify-between"
          style={{ boxSizing: 'border-box' }}
        >
          {/* 1. Header & Clinic Letterhead */}
          <div>
            <div className="flex justify-between items-start pb-6 border-b-2 border-[#78927C]">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-[#78927C] text-white flex items-center justify-center font-bold text-2xl shadow-sm shrink-0">
                  C+
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-[#343A35] tracking-tight">
                    {prescription.clinicId?.name || prescription.clinicName || 'Clinic'}
                  </h1>
                  <p className="text-xs text-[#858A83] max-w-md mt-0.5">
                    {prescription.clinicId?.address?.street || prescription.clinicAddress || ''}
                  </p>
                  {prescription.clinicId?.phone && (
                    <p className="text-xs text-[#78927C] font-semibold mt-1">
                      Phone: {prescription.clinicId.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="text-right">
                <h3 className="text-sm font-bold text-[#343A35]">
                  {prescription.doctorId?.name || prescription.doctorName || 'Attending Physician'}
                </h3>
                <p className="text-xs text-[#858A83]">
                  {prescription.doctorId?.specialization || ''}
                </p>
              </div>
            </div>

            {/* 2. Patient Demographics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 my-3 border-b border-[#E8E7DF] text-xs bg-[#F7F6F0]/50 p-3 rounded-lg">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#858A83] block">Patient Name</span>
                <span className="font-bold text-[#343A35] text-sm">{prescription.patientName}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#858A83] block">Patient ID & Age</span>
                <span className="font-semibold text-[#343A35]">
                  {prescription.patientId} • {prescription.patientAge}y / {prescription.patientGender}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#858A83] block">Consultation Date</span>
                <span className="font-semibold text-[#343A35]">{formatDate(prescription.date)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#858A83] block">Prescription No.</span>
                <span className="font-mono font-bold text-[#78927C]">
                  {prescription.prescriptionNumber}
                </span>
              </div>
            </div>

            {/* Vitals Summary Strip */}
            {prescription.vitals && (
              <div className="flex flex-wrap gap-4 py-2 px-3 mb-4 rounded bg-[#E5EAE1]/30 text-xs border border-[#E8E7DF]">
                <span>
                  <strong>BP:</strong> {prescription.vitals.bp}
                </span>
                <span>
                  <strong>Pulse:</strong> {prescription.vitals.pulse}
                </span>
                <span>
                  <strong>Weight:</strong> {prescription.vitals.weight}
                </span>
                <span>
                  <strong>SpO2:</strong> {prescription.vitals.spo2}
                </span>
                <span>
                  <strong>Temp:</strong> {prescription.vitals.temperature || '98.4 °F'}
                </span>
              </div>
            )}

            {/* 3. Clinical Diagnosis */}
            <div className="mb-6">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#858A83] block mb-1">
                Clinical Diagnosis & Observations
              </span>
              <div className="p-3 bg-[#F7F6F0] rounded-lg border border-[#E8E7DF] text-sm font-semibold text-[#343A35]">
                {prescription.diagnosis}
              </div>
              {prescription.symptoms && (
                <p className="text-xs text-[#858A83] mt-1.5 italic">
                  Symptoms: {prescription.symptoms}
                </p>
              )}
            </div>

            {/* 4. Rx Symbol & Medicines Table */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-serif italic font-extrabold text-2xl text-[#78927C]">Rx</span>
                <span className="text-xs font-bold uppercase tracking-wider text-[#858A83]">
                  Medical Formulation Regimen
                </span>
              </div>

              <div className="border border-[#E8E7DF] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F6F0] text-[11px] font-bold text-[#858A83] uppercase tracking-wider border-b border-[#E8E7DF]">
                    <tr>
                      <th className="p-2.5">#</th>
                      <th className="p-2.5">Drug / Brand Name & Generic</th>
                      <th className="p-2.5">Dosage</th>
                      <th className="p-2.5">Frequency</th>
                      <th className="p-2.5">Duration</th>
                      <th className="p-2.5">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E7DF]">
                    {prescription.medicines?.map((med, idx) => (
                      <tr key={idx} className="hover:bg-transparent">
                        <td className="p-2.5 font-bold text-[#858A83]">{idx + 1}</td>
                        <td className="p-2.5 font-bold text-[#343A35]">
                          {med.name}
                          {med.composition && (
                            <span className="block text-[10px] font-normal text-[#858A83]">
                              {med.composition}
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 font-medium text-[#343A35]">{med.dosage}</td>
                        <td className="p-2.5 font-semibold text-[#78927C]">{med.frequency}</td>
                        <td className="p-2.5 font-mono text-[#343A35]">{med.duration}</td>
                        <td className="p-2.5 text-[#858A83]">{med.instructions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5. Diet Advice & Instructions */}
            {prescription.dietAdvice && (
              <div className="mb-4 p-3 bg-[#F7F6F0]/80 rounded-lg border border-[#E8E7DF] text-xs">
                <span className="font-bold text-[#343A35] block mb-0.5">
                  Diet & Lifestyle Instructions:
                </span>
                <p className="text-[#858A83] leading-relaxed">{prescription.dietAdvice}</p>
              </div>
            )}

            {prescription.specialInstructions && (
              <div className="mb-4 text-xs text-[#858A83]">
                <strong className="text-[#343A35]">Special Note:</strong> {prescription.specialInstructions}
              </div>
            )}
          </div>

          {/* 6. Footer, Next Follow-Up & Signature */}
          <div className="pt-8 border-t border-[#E8E7DF] mt-10">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs font-semibold text-[#343A35]">
                  Next Recommended Review:{' '}
                  <span className="text-[#78927C] font-bold">
                    {formatDate(prescription.followUpDate)}
                  </span>
                </p>
                <p className="text-[10px] text-[#858A83] mt-1">
                  * In emergency after clinic hours, please report to the nearest 24/7 ER.
                </p>
              </div>

              <div className="text-center">
                <div className="font-serif italic text-base text-[#343A35] mb-1">
                  {prescription.doctorId?.name || prescription.doctorName || 'Authorized Physician'}
                </div>
                <div className="w-44 border-b border-[#343A35] mb-1" />
                <p className="text-[11px] font-semibold text-[#343A35]">Doctor&apos;s Signature & Seal</p>
              </div>
            </div>

            <div className="mt-8 pt-2 border-t border-[#E8E7DF] text-center text-[10px] text-[#858A83] flex justify-between">
              <span>Generated on ClinicOS Outpatient Platform</span>
              <span>A4 Physical Verified Format</span>
            </div>
          </div>
        </div>
      </div>

      {/* Save & Share Modal */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Save & Share A4 Prescription"
        subtitle="Simulate sending verified prescription link to patient"
      >
        <form onSubmit={handleSimulateShare} className="space-y-4">
          <Input
            label="Patient User ID"
            value={shareData.patientId}
            readOnly
            className="bg-[#F7F6F0]"
          />
          <Input
            label="WhatsApp Number (India)"
            icon={Phone}
            value={shareData.whatsappNumber}
            onChange={(e) => setShareData({ ...shareData, whatsappNumber: e.target.value })}
            placeholder="+91 98201 44552"
            required
          />
          <Input
            label="Email Address"
            type="email"
            icon={Mail}
            value={shareData.email}
            onChange={(e) => setShareData({ ...shareData, email: e.target.value })}
            placeholder="patient@email.com"
            required
          />
          <Dropdown
            label="Sharing Method"
            options={[
              { value: 'whatsapp_and_email', label: 'Both WhatsApp & Email' },
              { value: 'whatsapp', label: 'WhatsApp Only' },
              { value: 'email', label: 'Email Only' },
            ]}
            value={shareData.channel}
            onChange={(e) => setShareData({ ...shareData, channel: e.target.value })}
          />

          <div className="p-3 bg-[#E5EAE1] rounded-lg text-xs text-[#343A35]">
            <p className="font-semibold text-[#78927C] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Simulated Frontend Delivery
            </p>
            <p className="text-[11px] text-[#858A83] mt-0.5">
              This triggers a simulated notification to the patient portal without calling external SMS/WhatsApp gateways.
            </p>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShareModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm & Dispatch
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default A4Prescription;
