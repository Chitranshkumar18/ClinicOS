import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { prescriptionService } from '../../services/prescriptionService';
import { useAuth } from '../../context/AuthContext';
import {
  Stethoscope,
  Plus,
  Trash2,
  Calendar,
  FileCheck,
  AlertCircle,
  Activity,
  History,
} from 'lucide-react';

const Consultation = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser, currentClinic } = useAuth();
  const patientId = searchParams.get('patientId') || '';

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      symptoms: '',
      diagnosis: '',
      bp: '',
      pulse: '',
      weight: '',
      spo2: '',
      medicines: [
        {
          name: '',
          composition: '',
          dosage: '',
          frequency: '',
          duration: '',
          instructions: '',
        },
      ],
      dietAdvice: '',
      followUpDate: '',
      clinicalNotes: '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'medicines',
  });

  useEffect(() => {
    const fetchPatient = async () => {
      if (!patientId) return;
      try {
        const data = await patientService.getPatientById(patientId);
        setPatient(data);
      } catch {
        setPatient(null);
      }
    };
    fetchPatient();
  }, [patientId]);

  const onSubmit = async (formData) => {
    try {
      setLoading(true);
      const newRx = await prescriptionService.createPrescription({
        patientId: patient?._id || patient?.id || patientId,
        appointmentId: searchParams.get('appointmentId') || undefined,
        diagnosis: formData.diagnosis,
        medicines: formData.medicines,
        instructions: formData.dietAdvice,
        followUpDate: formData.followUpDate || undefined,
      });
      toast.success('Consultation saved! Opening standardized A4 prescription.');
      navigate(`/doctor/prescriptions/a4?rxId=${newRx._id || newRx.id}`);
    } catch (err) {
      toast.error(err.message || 'Unable to save consultation');
    } finally {
      setLoading(false);
    }
  };

  if (!patient) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Clinical Consultation"
          description="Select a patient from appointments or queue to start a consultation."
        />
        <div className="card-clean p-6 bg-white text-xs text-[#858A83]">
          No patient selected for consultation.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Clinical Consultation: ${patient.name}`}
        description={`Record clinical examination, symptoms, diagnosis & medication for ${patient.id}`}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={History}
              onClick={() => navigate(`/doctor/patients/history?patientId=${patient.id}`)}
            >
              Past Records
            </Button>
          </div>
        }
      />

      {/* Patient Quick Glance Banner */}
      <div className="card-clean p-4 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-base">
            {patient.name.charAt(0)}
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#343A35]">{patient.name}</h3>
            <p className="text-xs text-[#858A83]">
              {patient.age}y / {patient.gender} • Blood Group: {patient.bloodGroup} • {patient.phone}
            </p>
          </div>
        </div>

        {patient.allergies && patient.allergies[0] !== 'None known' && (
          <div className="px-3 py-1.5 rounded-lg bg-[#faeeee] border border-[#C87570]/30 text-xs text-[#C87570] font-medium flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Allergy Alert: {patient.allergies.join(', ')}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Vitals Recording Bar */}
        <div className="card-clean p-5 bg-white">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#858A83] mb-3 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#78927C]" />
            Patient Vitals
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="Blood Pressure" placeholder="e.g. 120/80 mmHg" {...register('bp')} />
            <Input label="Pulse Rate" placeholder="e.g. 72 bpm" {...register('pulse')} />
            <Input label="Body Weight" placeholder="e.g. 70 kg" {...register('weight')} />
            <Input label="Oxygen Sat (SpO2)" placeholder="e.g. 99%" {...register('spo2')} />
          </div>
        </div>

        {/* Symptoms & Diagnosis */}
        <div className="card-clean p-5 bg-white space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#858A83] flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 text-[#78927C]" />
            Clinical Findings & Diagnosis
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
                Symptoms & Complaints <span className="text-[#C87570]">*</span>
              </label>
              <textarea
                rows={3}
                className="w-full rounded-lg bg-white border border-[#E8E7DF] p-3 text-sm text-[#343A35] focus:outline-none focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]"
                placeholder="Chief complaints, onset, duration..."
                {...register('symptoms', { required: 'Please record symptoms' })}
              />
              {errors.symptoms && (
                <p className="mt-1 text-xs text-[#C87570]">{errors.symptoms.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
                Clinical Diagnosis <span className="text-[#C87570]">*</span>
              </label>
              <textarea
                rows={3}
                className="w-full rounded-lg bg-white border border-[#E8E7DF] p-3 text-sm text-[#343A35] focus:outline-none focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]"
                placeholder="Provisional or confirmed medical diagnosis..."
                {...register('diagnosis', { required: 'Diagnosis is required' })}
              />
              {errors.diagnosis && (
                <p className="mt-1 text-xs text-[#C87570]">{errors.diagnosis.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Medicines Section */}
        <div className="card-clean p-5 bg-white space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E8E7DF]">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#858A83]">
                Prescribed Medicines
              </h4>
              <p className="text-xs text-[#858A83]">Add drugs, dosages, frequency, and instructions</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={Plus}
              onClick={() =>
                append({
                  name: '',
                  composition: '',
                  dosage: '1 Tablet',
                  frequency: 'Once daily (1-0-0)',
                  duration: '15 Days',
                  instructions: 'After food',
                })
              }
            >
              Add Medicine
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="p-4 rounded-xl border border-[#E8E7DF] bg-[#F7F6F0]/40 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78927C]">Drug #{index + 1}</span>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-[#C87570] hover:text-[#9e4c47] p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div className="lg:col-span-2">
                    <Input
                      label="Medicine Brand Name"
                      placeholder="e.g. Tab. Pan 40"
                      {...register(`medicines.${index}.name`, { required: 'Medicine name is required' })}
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <Input
                      label="Generic / Composition"
                      placeholder="e.g. Pantoprazole 40mg"
                      {...register(`medicines.${index}.composition`)}
                    />
                  </div>
                  <div>
                    <Input
                      label="Dosage"
                      placeholder="e.g. 1 Tab"
                      {...register(`medicines.${index}.dosage`)}
                    />
                  </div>
                  <div>
                    <Input
                      label="Duration"
                      placeholder="e.g. 30 Days"
                      {...register(`medicines.${index}.duration`)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Frequency / Timing"
                    placeholder="e.g. Morning & Night (1-0-1)"
                    {...register(`medicines.${index}.frequency`)}
                  />
                  <Input
                    label="Special Instructions"
                    placeholder="e.g. Take empty stomach 30 mins before breakfast"
                    {...register(`medicines.${index}.instructions`)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dietary Advice & Follow-up */}
        <div className="card-clean p-5 bg-white grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5">
              Dietary & Lifestyle Advice
            </label>
            <textarea
              rows={3}
              className="w-full rounded-lg bg-white border border-[#E8E7DF] p-3 text-sm text-[#343A35] focus:outline-none focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]"
              placeholder="Low salt, hydration, exercise guidelines..."
              {...register('dietAdvice')}
            />
          </div>

          <div className="space-y-4">
            <Input
              label="Recommended Follow-up Date"
              type="date"
              icon={Calendar}
              {...register('followUpDate')}
            />
            <Input
              label="Doctor Internal Notes (Confidential)"
              placeholder="Clinical observation notes..."
              {...register('clinicalNotes')}
            />
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <Button variant="outline" size="lg" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            icon={FileCheck}
            iconPosition="right"
          >
            Finalize & Generate A4 Prescription
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Consultation;
