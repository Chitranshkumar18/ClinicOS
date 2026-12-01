import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { appointmentService } from '../../services/appointmentService';
import {
  CalendarPlus,
  Stethoscope,
  Calendar,
  CheckCircle2,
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
    formState: { errors },
  } = useForm({
    defaultValues: {
      doctorId: '',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      reason: '',
    },
  });

  const onSubmit = async (formData) => {
    try {
      setLoading(true);
      const newApt = await appointmentService.bookAppointment({
        doctorId: formData.doctorId.trim(),
        appointmentDate: formData.date,
        appointmentTime: selectedSlot,
        appointmentType: 'Online',
        reason: formData.reason,
      });

      setConfirmation(newApt);
      toast.success('Appointment booked successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Book Doctor Consultation"
        description="Enter your doctor's ID, choose a visit date, and select your preferred OPD time slot."
      />

      <div className="card-clean p-6 sm:p-8 bg-white max-w-3xl space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Doctor ID"
            icon={Stethoscope}
            placeholder="Enter clinic doctor ID"
            required
            {...register('doctorId', { required: 'Please enter a doctor ID' })}
            error={errors.doctorId?.message}
          />

          <Input
            label="Preferred Consultation Date"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            icon={Calendar}
            required
            {...register('date', { required: 'Select appointment date' })}
            error={errors.date?.message}
          />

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

          <Input
            label="Reason for Visit / Symptoms"
            placeholder="e.g. Follow-up consultation..."
            required
            {...register('reason', { required: 'Reason is required' })}
            error={errors.reason?.message}
          />

          <div className="pt-4 border-t border-[#E8E7DF] flex justify-end">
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
                Appointment Reference
              </p>
              <p className="text-xs font-semibold text-[#78927C] mt-1 font-mono">
                {confirmation._id || confirmation.id}
              </p>
            </div>

            <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-1 text-left border border-[#E8E7DF]">
              <p>
                <strong>Date &amp; Time:</strong> {confirmation.appointmentTime} on{' '}
                {confirmation.appointmentDate?.split('T')[0]}
              </p>
              <p>
                <strong>Status:</strong> {confirmation.status}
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
