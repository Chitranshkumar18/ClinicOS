import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';

const timeSlots = [
  '09:30 AM',
  '10:30 AM',
  '11:30 AM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
];

const RescheduleAppointment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const aptId = searchParams.get('aptId') || 'APT-1007';

  const [newDate, setNewDate] = useState('2026-12-08');
  const [newTime, setNewTime] = useState('11:30 AM');
  const [loading, setLoading] = useState(false);

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await appointmentService.rescheduleAppointment(aptId, {
        date: newDate,
        time: newTime,
      });
      toast.success('Appointment rescheduled successfully!');
      navigate('/patient/my-appointments');
    } catch (err) {
      toast.error('Failed to reschedule');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(-1)}>
        Back to Appointments
      </Button>

      <PageHeader
        title="Reschedule Appointment"
        description={`Modify date and timing for consultation ${aptId}`}
      />

      <div className="card-clean p-6 bg-white max-w-xl space-y-6">
        <form onSubmit={handleReschedule} className="space-y-5">
          <Input
            label="Select New Date"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-2">
              Available Slots for Selected Date
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setNewTime(slot)}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-colors ${
                    newTime === slot
                      ? 'bg-[#78927C] text-white border-[#78927C] shadow-sm'
                      : 'bg-[#F7F6F0] text-[#343A35] border-[#E8E7DF] hover:border-[#78927C]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E7DF] flex justify-end gap-2">
            <Button variant="outline" size="md" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" loading={loading}>
              Save New Slot
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RescheduleAppointment;
