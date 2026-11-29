import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { patientService } from '../../services/patientService';
import { labReportService } from '../../services/labReportService';
import {
  FlaskConical,
  UploadCloud,
  FileCheck2,
  Share2,
  User,
  Calendar,
  AlertCircle,
  File,
} from 'lucide-react';

const UploadLabReport = () => {
  const navigate = useNavigate();
  const [patientIdInput, setPatientIdInput] = useState('PAT-4081');
  const [patientPreview, setPatientPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharePatientId, setSharePatientId] = useState('PAT-4081');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      reportTitle: 'Comprehensive Glycemic & Lipid Profile',
      category: 'Biochemistry',
      date: new Date().toISOString().split('T')[0],
      labName: 'Aura Care In-House Diagnostic Center',
      findingsSummary: 'Fasting glucose 118 mg/dL, HbA1c 6.8%. Normal renal parameters.',
    },
  });

  // Dynamic lookup of patient as ID is typed
  useEffect(() => {
    const lookup = async () => {
      if (patientIdInput.length >= 4) {
        try {
          const pat = await patientService.getPatientById(patientIdInput.trim());
          setPatientPreview(pat);
          setSharePatientId(pat ? pat.id : patientIdInput);
        } catch {
          setPatientPreview(null);
        }
      } else {
        setPatientPreview(null);
      }
    };
    const timer = setTimeout(lookup, 300);
    return () => clearTimeout(timer);
  }, [patientIdInput]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      toast.success(`Attached: ${file.name}`);
    }
  };

  const handleFormSubmit = async (formData) => {
    if (!patientPreview) {
      toast.error('Please enter a valid Patient ID');
      return;
    }
    // Open the Save & Share modal
    setShareModalOpen(true);
  };

  const handleConfirmSaveAndShare = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await labReportService.uploadReport({
        patientId: patientPreview.id,
        patientName: patientPreview.name,
        reportTitle: 'Comprehensive Glycemic & Lipid Profile',
        category: 'Biochemistry',
        date: new Date().toISOString().split('T')[0],
        labName: 'Aura Care In-House Diagnostic Center',
      });
      setShareModalOpen(false);
      toast.success(
        `Diagnostic report successfully attached & dispatched to Patient ID ${sharePatientId} (Preview Mode)!`
      );
      navigate('/receptionist/lab-reports');
    } catch (err) {
      toast.error('Simulation error while uploading');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Diagnostic Investigation Report"
        description="Attach PDF, JPG, or PNG lab findings and associate with patient electronic health card."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="card-clean p-6 bg-white lg:col-span-2 space-y-5">
          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
            {/* File Dropzone */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
                Upload File (PDF / JPG / PNG)
              </label>
              <div className="border-2 border-dashed border-[#E8E7DF] rounded-xl p-6 text-center hover:border-[#78927C] transition-colors bg-[#F7F6F0]/40">
                <input
                  type="file"
                  id="lab-file-upload"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <label htmlFor="lab-file-upload" className="cursor-pointer block">
                  <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mx-auto mb-2">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#343A35]">
                    {selectedFile ? selectedFile.name : 'Click to select report document or drag and drop'}
                  </p>
                  <p className="text-xs text-[#858A83] mt-1">
                    PDF, JPEG, or PNG up to 15MB (Standard lab format)
                  </p>
                </label>
              </div>
            </div>

            {/* Patient ID with Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Input
                  label="Patient User ID"
                  icon={User}
                  placeholder="e.g. PAT-4081"
                  value={patientIdInput}
                  onChange={(e) => setPatientIdInput(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#858A83] mb-1.5">
                  Patient Name Preview
                </label>
                <div className="h-10 px-3.5 rounded-lg bg-[#F7F6F0] border border-[#E8E7DF] flex items-center text-xs">
                  {patientPreview ? (
                    <span className="font-bold text-[#78927C]">
                      {patientPreview.name} ({patientPreview.age}y/{patientPreview.gender})
                    </span>
                  ) : (
                    <span className="text-[#858A83] italic">Enter valid patient ID to preview...</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Report Title"
                placeholder="e.g. Complete Blood Count (CBC)"
                required
                {...register('reportTitle', { required: 'Report title is required' })}
              />

              <Dropdown
                label="Diagnostic Category"
                options={[
                  'Biochemistry',
                  'Hematology',
                  'Cardiology Diagnostics',
                  'Radiology & X-Ray',
                  'Pathology & Histology',
                  'Microbiology & Culture',
                ]}
                {...register('category')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Investigation Date" type="date" icon={Calendar} {...register('date')} />
              <Input label="Diagnostic Lab Name" placeholder="Lab center name" {...register('labName')} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
                Key Findings Summary
              </label>
              <textarea
                rows={2}
                className="w-full rounded-lg bg-white border border-[#E8E7DF] p-3 text-sm text-[#343A35] focus:outline-none focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]"
                placeholder="Highlights from the pathology report..."
                {...register('findingsSummary')}
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                variant="champagne"
                size="lg"
                icon={Share2}
                iconPosition="right"
              >
                Save & Share Report
              </Button>
            </div>
          </form>
        </div>

        {/* Right Info Card */}
        <div className="card-clean p-6 bg-white space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#343A35] pb-3 border-b border-[#E8E7DF]">
            <FlaskConical className="w-5 h-5 text-[#78927C]" />
            <span>Diagnostic Filing Guidelines</span>
          </div>
          <p className="text-xs text-[#858A83] leading-relaxed">
            Attached lab reports become immediately viewable in both the Doctor Consultation Room and
            the Patient Portal.
          </p>
          <div className="p-3 bg-[#E5EAE1] rounded-xl text-xs space-y-1 text-[#343A35]">
            <p className="font-semibold text-[#78927C]">Frontend Preview Mode</p>
            <p className="text-[11px] text-[#858A83]">
              Upload simulations generate mock attachment tokens without uploading to external cloud storage.
            </p>
          </div>
        </div>
      </div>

      {/* Save & Share Modal (Requirement: "Save & Share must open a form asking for Patient User ID") */}
      <Modal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title="Confirm Lab Report Attachment"
        subtitle="Confirm patient recipient for this diagnostic document"
        size="sm"
      >
        <form onSubmit={handleConfirmSaveAndShare} className="space-y-4">
          <Input
            label="Confirm Patient User ID"
            value={sharePatientId}
            onChange={(e) => setSharePatientId(e.target.value)}
            required
            helperText="The report will be tied to this patient's digital health record."
          />

          <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-1 border border-[#E8E7DF]">
            <p className="font-semibold text-[#343A35]">Report: Comprehensive Glycemic Profile</p>
            <p className="text-[11px] text-[#858A83]">Recipient: {patientPreview?.name || sharePatientId}</p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setShareModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={loading}>
              Confirm & Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UploadLabReport;
