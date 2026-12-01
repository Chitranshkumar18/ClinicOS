import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Ticket,
  Clock,
  QrCode,
  FileText,
  FlaskConical,
} from 'lucide-react';
import DashboardStatCard from '../../components/common/DashboardStatCard';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { prescriptionService } from '../../services/prescriptionService';
import { labReportService } from '../../services/labReportService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labReports, setLabReports] = useState([]);
  const [queueEntries, setQueueEntries] = useState([]);

  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        const [apts, rx, labs, queue] = await Promise.allSettled([
          appointmentService.getPatientAppointments(),
          prescriptionService.getPatientPrescriptions(),
          labReportService.getPatientReports(),
          appointmentService.getWaitingPatients('patient'),
        ]);
        if (apts.status === 'fulfilled') setAppointments(apts.value || []);
        if (rx.status === 'fulfilled') setPrescriptions(rx.value || []);
        if (labs.status === 'fulfilled') setLabReports(labs.value || []);
        if (queue.status === 'fulfilled') setQueueEntries(queue.value || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchPatientData();
  }, []);

  const upcomingApt = appointments.find((a) => !['Completed', 'Cancelled'].includes(a.status));
  const activeToken = queueEntries[0];

  return (
    <div className="space-y-6">
      <div className="card-clean p-6 bg-gradient-to-r from-white via-white to-[#E5EAE1]/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
            Patient Health Desk
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#343A35] mt-1.5">
            Welcome back, {currentUser?.name || 'Patient'}
          </h2>
          {currentUser?.patientId && (
            <p className="text-xs text-[#858A83] mt-1 font-mono">
              Health ID: {currentUser.patientId}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="champagne"
            size="sm"
            icon={QrCode}
            onClick={() => navigate('/patient/my-qr-code')}
          >
            My QR Health Card
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Calendar}
            onClick={() => navigate('/patient/book-appointment')}
          >
            Book Consultation
          </Button>
        </div>
      </div>

      <div className="card-clean p-6 bg-white border-2 border-[#78927C]/30 shadow-soft">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-16 h-16 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex flex-col items-center justify-center font-mono font-bold shrink-0">
              <span className="text-[9px] uppercase tracking-wider text-[#858A83]">Your Token</span>
              <span className="text-2xl leading-none text-[#343A35]">
                {activeToken?.tokenNumber ? `#${activeToken.tokenNumber}` : '--'}
              </span>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded">
                OPD Live Queue
              </span>
              <h3 className="text-base font-bold text-[#343A35] mt-1">
                {activeToken
                  ? `Consultation with ${activeToken.doctorId?.name || 'Doctor'}`
                  : 'No active OPD queue token'}
              </h3>
              <p className="text-xs text-[#858A83]">
                {activeToken ? `Status: ${activeToken.status}` : 'Book an appointment to join a clinic queue.'}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={Ticket}
            onClick={() => navigate('/patient/token-status')}
          >
            Open Live Token Tracker
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          title="Total Consults"
          value={appointments.length}
          subtitle="Recorded appointments"
          icon={Calendar}
          accentColor="#78927C"
        />
        <DashboardStatCard
          title="Digital Prescriptions"
          value={prescriptions.length}
          subtitle="Ready for download"
          icon={FileText}
          accentColor="#D6B77A"
        />
        <DashboardStatCard
          title="Diagnostic Reports"
          value={labReports.length}
          subtitle="Verified by clinic"
          icon={FlaskConical}
          accentColor="#6E9878"
        />
        <DashboardStatCard
          title="Active Queue"
          value={queueEntries.length}
          subtitle="Live clinic tokens"
          icon={Clock}
          accentColor="#858A83"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-clean p-6 bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-sm font-bold text-[#343A35]">Next Scheduled Appointment</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/patient/my-appointments')}
            >
              All Bookings
            </Button>
          </div>

          {upcomingApt ? (
            <div className="p-4 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#343A35]">
                    {upcomingApt.doctorId?.name || 'Consulting Physician'}
                  </h4>
                  <p className="text-xs text-[#858A83]">
                    {upcomingApt.doctorId?.specialization || ''}
                  </p>
                </div>
                <span className="font-mono font-bold text-xs text-[#78927C] bg-[#E5EAE1] px-2 py-0.5 rounded">
                  {upcomingApt.status}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#858A83]">
                <span>Date: {formatDate(upcomingApt.appointmentDate)}</span>
                <span>Time: {upcomingApt.appointmentTime}</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#858A83] italic">No upcoming appointments scheduled.</p>
          )}
        </div>

        <div className="card-clean p-6 bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-sm font-bold text-[#343A35]">Latest Digital Prescription</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/patient/my-prescriptions')}
            >
              View All
            </Button>
          </div>

          {prescriptions.length > 0 ? (
            <div className="p-4 rounded-xl bg-[#F7F6F0] border border-[#E8E7DF] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#343A35]">
                    {prescriptions[0].diagnosis || 'Consultation Prescription'}
                  </h4>
                  <p className="text-xs text-[#858A83]">
                    Prescribed by {prescriptions[0].doctorId?.name || 'Doctor'} on{' '}
                    {formatDate(prescriptions[0].createdAt)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#858A83]">
                {prescriptions[0].medicines?.length || 0} medicines prescribed
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#858A83] italic">No prescriptions recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
