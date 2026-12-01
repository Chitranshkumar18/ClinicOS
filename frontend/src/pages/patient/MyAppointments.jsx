import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { appointmentService } from '../../services/appointmentService';
import { formatDate } from '../../utils/formatDate';
import {
  Calendar,
  Clock,
  Stethoscope,
  Plus,
  RotateCcw,
  XCircle,
  FileText,
  Ticket,
} from 'lucide-react';

const MyAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'Upcoming', 'Completed'
  const [loading, setLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState(null);

  const fetchApts = async () => {
    try {
      setLoading(true);
      const data = await appointmentService.getPatientAppointments();
      setAppointments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApts();
  }, []);

  const handleCancelApt = async (aptId) => {
    try {
      await appointmentService.cancelAppointment(aptId);
      toast.success('Appointment cancelled');
      setSelectedApt(null);
      fetchApts();
    } catch (err) {
      toast.error(err.message || 'Unable to cancel appointment');
    }
  };

  const filteredAppointments = appointments.filter((a) => {
    if (activeTab === 'Upcoming') return a.status === 'Scheduled';
    if (activeTab === 'Completed') return a.status === 'Completed';
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Medical Consultations"
        description="Track your scheduled appointments, consultation notes and past clinical visits."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/patient/book-appointment')}
          >
            Book New Consult
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8E7DF] pb-3 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('ALL')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'ALL'
              ? 'bg-[#78927C] text-white shadow-xs'
              : 'text-[#858A83] hover:text-[#343A35] bg-white border border-[#E8E7DF]'
          }`}
        >
          All Consultations ({appointments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('Upcoming')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'Upcoming'
              ? 'bg-[#78927C] text-white shadow-xs'
              : 'text-[#858A83] hover:text-[#343A35] bg-white border border-[#E8E7DF]'
          }`}
        >
          Upcoming
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('Completed')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'Completed'
              ? 'bg-[#78927C] text-white shadow-xs'
              : 'text-[#858A83] hover:text-[#343A35] bg-white border border-[#E8E7DF]'
          }`}
        >
          Completed History
        </button>
      </div>

      {/* Appointment Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredAppointments.map((apt) => (
          <div key={apt.id} className="card-clean-hover p-5 bg-white space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-sm shrink-0">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#343A35]">{apt.doctorName}</h4>
                  <p className="text-xs text-[#858A83]">{apt.department}</p>
                  <p className="text-[11px] font-mono font-bold text-[#78927C] mt-0.5">
                    Token #{apt.tokenNumber}
                  </p>
                </div>
              </div>
              <StatusBadge status={apt.status} />
            </div>

            <div className="p-3 bg-[#F7F6F0] rounded-xl text-xs space-y-1 text-[#858A83] border border-[#E8E7DF]">
              <div className="flex items-center justify-between text-[#343A35] font-semibold">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#78927C]" />
                  {formatDate(apt.date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#78927C]" />
                  {apt.time}
                </span>
              </div>
              <p className="pt-1 truncate">
                <strong className="text-[#343A35]">Reason:</strong> {apt.reason}
              </p>
              {apt.consultationNotes && (
                <p className="pt-1 text-[#78927C]">
                  <strong>Doctor Notes:</strong> {apt.consultationNotes}
                </p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              {apt.status === 'Scheduled' && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/patient/reschedule?aptId=${apt.id}`)}
                  >
                    Reschedule
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[#C87570]"
                    onClick={() => setSelectedApt(apt)}
                  >
                    Cancel
                  </Button>
                </>
              )}
              {apt.status === 'Completed' && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={FileText}
                  onClick={() => navigate('/patient/my-prescriptions')}
                >
                  View Prescription
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Cancellation Confirmation Modal */}
      {selectedApt && (
        <Modal
          isOpen={!!selectedApt}
          onClose={() => setSelectedApt(null)}
          title="Cancel Appointment"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-xs text-[#858A83]">
              Are you sure you want to cancel your consultation with{' '}
              <strong>{selectedApt.doctorName}</strong> on {formatDate(selectedApt.date)} at{' '}
              {selectedApt.time}?
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedApt(null)}>
                Keep Appointment
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleCancelApt(selectedApt.id)}
              >
                Yes, Cancel
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default MyAppointments;
