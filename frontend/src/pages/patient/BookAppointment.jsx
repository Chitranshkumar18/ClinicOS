import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { mockDoctors } from '../../data/mockData';
import { appointmentService } from '../../services/appointmentService';
import {
  CalendarPlus,
  Building2,
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  Ticket,
} from 'lucide-react';

const timeSlots = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
];

const PatientBookAppointment = () => {
  const navigate = useNavigate();
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM');
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      clinic: 'Aura Care Super Speciality Clinic (Indiranagar)',
      doctorId: 'DOC-101',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
      reason: 'Regular consultation & review of lab investigations',
    },
  });

  const selectedDoctorId = watch('doctorId');
  const activeDoctor = mockDoctors.find((d) => d.id === selectedDoctorId) || mockDoctors[0];

  const onSubmit = async (formData) => {
    try {
      setLoading(true);
      const newApt = await appointmentService.bookAppointment({
        patientId: 'PAT-4081',
        patientName: 'Aarav Patel',
        patientAge: 38,
        patientGender: 'Male',
        patientPhone: '+91 98201 44552',
        doctorId: activeDoctor.id,
        doctorName: activeDoctor.name,
        department: activeDoctor.specialization,
        date: formData.date,
        time: selectedSlot,
        reason: formData.reason,
        fee: activeDoctor.consultationFee,
      });

      setConfirmation(newApt);
      toast.success(`Booking confirmed! Token #${newApt.tokenNumber} allocated.`);
    } catch (err) {
      toast.error('Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book Doctor Consultation"
        description="Choose clinical department, doctor, visit date and your preferred OPD time slot."
      />

      <div className="card-clean p-6 sm:p-8 bg-white max-w-3xl space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Clinic Selection */}
          <Dropdown
            label="Clinic Branch"
            icon={Building2}
            options={[
              'Aura Care Super Speciality Clinic (Indiranagar, Bengaluru)',
              'Aura Care Polyclinic (Koramangala, Bengaluru)',
            ]}
            {...register('clinic')}
          />

          {/* Doctor Selection */}
          <div>
            <Dropdown
              label="Select Doctor & Speciality"
              icon={Stethoscope}
              options={mockDoctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.specialization}) — ₹${d.consultationFee}`,
              }))}
              required
              {...register('doctorId', { required: 'Please select a doctor' })}
            />

            {/* Doctor Bio Card */}
            {activeDoctor && (
              <div className="mt-3 p-3.5 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF] flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-sm shrink-0">
                  {activeDoctor.name.charAt(4)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#343A35]">{activeDoctor.name}</h4>
                  <p className="text-xs text-[#858A83]">{activeDoctor.qualifications}</p>
                  <p className="text-[11px] text-[#78927C] font-semibold mt-0.5">
                    Experience: {activeDoctor.experienceYears} Years • Consultation Fee: ₹{activeDoctor.consultationFee}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Date Picker */}
          <Input
            label="Preferred Consultation Date"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            icon={Calendar}
            required
            {...register('date', { required: 'Select appointment date' })}
          />

          {/* Time Slot Grid */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-2">
              Select Time Slot
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={`py-2 px-2 text-xs font-semibold rounded-lg border transition-all text-center ${
                    selectedSlot === slot
                      ? 'bg-[#78927C] text-white border-[#78927C] shadow-sm'
                      : 'bg-[#F7F6F0] text-[#343A35] border-[#E8E7DF] hover:border-[#78927C]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Reason */}
          <Input
            label="Reason for Visit / Symptoms"
            placeholder="e.g. Follow-up on blood pressure regulation..."
            required
            {...register('reason', { required: 'Reason is required' })}
          />

          <div className="pt-4 border-t border-[#E8E7DF] flex items-center justify-between">
            <div>
              <span className="text-xs text-[#858A83] block">OPD Consultation Fee</span>
              <span className="text-lg font-bold text-[#343A35]">₹{activeDoctor.consultationFee}</span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              icon={CalendarPlus}
              iconPosition="right"
            >
              Confirm Appointment
            </Button>
          </div>
        </form>
      </div>

      {/* Confirmation Dialog Modal */}
      {confirmation && (
        <Modal
          isOpen={!!confirmation}
          onClose={() => setConfirmation(null)}
          title="Booking Confirmed!"
          size="sm"
        >
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#858A83]">
                Your Assigned Token
              </p>
              <div className="text-5xl font-black font-mono text-[#343A35] mt-1">
                #{confirmation.tokenNumber}
              </div>
              <p className="text-xs font-semibold text-[#78927C] mt-1">
                Appointment ID: {confirmation.id}
              </p>
            </div>

            <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-1 text-left border border-[#E8E7DF]">
              <p>
                <strong>Doctor:</strong> {confirmation.doctorName}
              </p>
              <p>
                <strong>Date & Time:</strong> {confirmation.time} on {confirmation.date}
              </p>
              <p>
                <strong>Clinic:</strong> Aura Care Indiranagar
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => {
                setConfirmation(null);
                navigate('/patient/my-appointments');
              }}
            >
              Go to My Appointments
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PatientBookAppointment;
