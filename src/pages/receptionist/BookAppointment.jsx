import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { mockDoctors } from '../../data/mockData';
import { patientService } from '../../services/patientService';
import { appointmentService } from '../../services/appointmentService';
import {
  CalendarPlus,
  Search,
  User,
  Clock,
  Calendar,
  Ticket,
  CheckCircle2,
  Printer,
} from 'lucide-react';

const timeSlots = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
];

const BookAppointment = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('11:30 AM');
  const [loading, setLoading] = useState(false);
  const [bookedConfirmation, setBookedConfirmation] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      doctorId: 'DOC-101',
      date: new Date().toISOString().split('T')[0],
      reason: 'General OPD Consultation & Health Checkup',
      fee: 800,
    },
  });

  useEffect(() => {
    const fetchPatients = async () => {
      const data = await patientService.getAllPatients();
      setPatients(data);
      if (data.length > 0) {
        setSelectedPatient(data[0]);
      }
    };
    fetchPatients();
  }, []);

  const handlePatientSelect = (pat) => {
    setSelectedPatient(pat);
    setSearchQuery('');
  };

  const onSubmit = async (data) => {
    if (!selectedPatient) {
      toast.error('Please select a patient');
      return;
    }

    try {
      setLoading(true);
      const doctor = mockDoctors.find((d) => d.id === data.doctorId) || mockDoctors[0];
      const newApt = await appointmentService.bookAppointment({
        patientId: selectedPatient.id,
        patientName: selectedPatient.name,
        patientAge: selectedPatient.age,
        patientGender: selectedPatient.gender,
        patientPhone: selectedPatient.phone,
        doctorId: doctor.id,
        doctorName: doctor.name,
        department: doctor.specialization,
        date: data.date,
        time: selectedSlot,
        reason: data.reason,
        fee: doctor.consultationFee,
      });

      setBookedConfirmation(newApt);
      toast.success(`Appointment booked! Token #${newApt.tokenNumber} issued.`);
    } catch (err) {
      toast.error('Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule OPD Appointment"
        description="Lookup registered patient, select clinical consultant, allocate slot and issue token."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Patient Lookup Panel */}
        <div className="card-clean p-6 bg-white space-y-4">
          <div className="pb-3 border-b border-[#E8E7DF] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#343A35]">1. Patient Selection</h3>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded">
              Step 1 of 2
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#858A83] absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID or mobile..."
              className="w-full bg-[#F7F6F0] border border-[#E8E7DF] rounded-lg pl-9 pr-3 py-2 text-xs text-[#343A35] focus:outline-none focus:border-[#78927C]"
            />
          </div>

          {searchQuery && (
            <div className="max-h-48 overflow-y-auto border border-[#E8E7DF] rounded-lg divide-y divide-[#E8E7DF] bg-white">
              {filteredPatients.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handlePatientSelect(p)}
                  className="p-2.5 text-xs hover:bg-[#F7F6F0] cursor-pointer transition-colors"
                >
                  <p className="font-semibold text-[#343A35]">{p.name}</p>
                  <p className="text-[10px] text-[#858A83]">
                    {p.id} • {p.phone}
                  </p>
                </div>
              ))}
            </div>
          )}

          {selectedPatient && (
            <div className="p-4 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF] space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-sm">
                  {selectedPatient.name.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#343A35]">{selectedPatient.name}</h4>
                  <p className="text-xs text-[#858A83] font-mono">{selectedPatient.id}</p>
                </div>
              </div>
              <div className="pt-2 border-t border-[#E8E7DF] text-xs space-y-1 text-[#858A83]">
                <p>
                  Age / Gender: <span className="text-[#343A35] font-medium">{selectedPatient.age}y / {selectedPatient.gender}</span>
                </p>
                <p>
                  Mobile: <span className="text-[#343A35] font-medium">{selectedPatient.phone}</span>
                </p>
                <p>
                  Blood Group: <span className="text-[#78927C] font-semibold">{selectedPatient.bloodGroup}</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Booking Form & Slot Picker */}
        <div className="card-clean p-6 bg-white lg:col-span-2 space-y-5">
          <div className="pb-3 border-b border-[#E8E7DF] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#343A35]">2. Doctor & Time Slot Allocation</h3>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded">
              Step 2 of 2
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Dropdown
                label="Select Consulting Physician"
                options={mockDoctors.map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.specialization})`,
                }))}
                required
                {...register('doctorId', { required: 'Doctor is required' })}
              />

              <Input
                label="Appointment Date"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                required
                {...register('date', { required: 'Date is required' })}
              />
            </div>

            {/* Time Slot Picker */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-2">
                Available OPD Time Slot
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2 px-1 text-xs font-semibold rounded-lg border transition-all text-center ${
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
              label="Reason for OPD Consultation"
              placeholder="e.g. Fever & cough review, blood pressure checkup..."
              {...register('reason')}
            />

            <div className="pt-4 border-t border-[#E8E7DF] flex items-center justify-between">
              <div className="text-xs">
                <span className="text-[#858A83] block">Consultation Fee</span>
                <span className="text-base font-bold text-[#343A35]">₹800</span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                loading={loading}
                icon={CalendarPlus}
                iconPosition="right"
              >
                Confirm Booking & Issue Token
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Token Confirmation Modal */}
      {bookedConfirmation && (
        <Modal
          isOpen={!!bookedConfirmation}
          onClose={() => setBookedConfirmation(null)}
          title="Appointment & Token Confirmation"
          size="sm"
        >
          <div className="text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#E5EAE1] text-[#6E9878] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#858A83]">
                OPD Queue Token
              </p>
              <div className="text-5xl font-black font-mono text-[#343A35] mt-1">
                #{bookedConfirmation.tokenNumber}
              </div>
              <p className="text-xs font-semibold text-[#78927C] mt-1">
                Appointment ID: {bookedConfirmation.id}
              </p>
            </div>

            <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-1 text-left border border-[#E8E7DF]">
              <p>
                <strong>Patient:</strong> {bookedConfirmation.patientName} ({bookedConfirmation.patientId})
              </p>
              <p>
                <strong>Doctor:</strong> {bookedConfirmation.doctorName}
              </p>
              <p>
                <strong>Slot:</strong> {bookedConfirmation.time} on {bookedConfirmation.date}
              </p>
            </div>

            <div className="flex gap-2 justify-center pt-2">
              <Button
                variant="outline"
                size="sm"
                icon={Printer}
                onClick={() => {
                  toast.success('Printing token receipt slip...');
                  setBookedConfirmation(null);
                }}
              >
                Print Token Slip
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setBookedConfirmation(null);
                  navigate('/receptionist/appointments');
                }}
              >
                View in Schedule
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BookAppointment;
