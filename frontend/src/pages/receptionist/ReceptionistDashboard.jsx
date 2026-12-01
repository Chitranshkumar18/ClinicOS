import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  CalendarPlus,
  FlaskConical,
  Receipt,
  Pill,
  ArrowRight,
  Ticket,
} from 'lucide-react';
import DashboardStatCard from '../../components/common/DashboardStatCard';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import QueueCard from '../../components/appointments/QueueCard';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import { prescriptionService } from '../../services/prescriptionService';
import { useAuth } from '../../context/AuthContext';

const ReceptionistDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, currentClinic } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [waitingQueue, setWaitingQueue] = useState([]);
  const [patients, setPatients] = useState([]);
  const [todayMedicines, setTodayMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [todayApts, queue, patList, meds] = await Promise.allSettled([
          appointmentService.getTodayAppointments('receptionist'),
          appointmentService.getWaitingPatients('receptionist'),
          patientService.getAllPatients(),
          prescriptionService.getTodayUpdatedMedicines(),
        ]);
        if (todayApts.status === 'fulfilled') setAppointments(todayApts.value || []);
        if (queue.status === 'fulfilled') setWaitingQueue(queue.value || []);
        if (patList.status === 'fulfilled') setPatients(patList.value || []);
        if (meds.status === 'fulfilled') setTodayMedicines(meds.value || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const completedCount = appointments.filter((a) => a.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Front Desk Hero Header */}
      <div className="card-clean p-6 bg-gradient-to-r from-white via-white to-[#E5EAE1]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a7332] bg-[#fbf4e8] px-2.5 py-0.5 rounded-full">
            Front Desk Console
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#343A35] mt-1.5">
            {currentClinic?.name || currentUser?.clinicName || 'Clinic Reception Desk'}
          </h2>
          <p className="text-xs text-[#858A83] mt-1">
            Front Office Queue, Appointments &amp; Billing Console
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="champagne"
            size="sm"
            icon={CalendarPlus}
            onClick={() => navigate('/receptionist/book-appointment')}
          >
            Book Appointment
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={FlaskConical}
            onClick={() => navigate('/receptionist/upload-lab-report')}
          >
            Attach Lab PDF
          </Button>
        </div>
      </div>

      {/* 4 Dashboard Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardStatCard
          title="Today's Appointments"
          value={appointments.length}
          subtitle="Total schedule"
          icon={Calendar}
          accentColor="#78927C"
        />
        <DashboardStatCard
          title="Waiting Patients"
          value={waitingQueue.length}
          subtitle="Currently in lounge"
          icon={Clock}
          accentColor="#D5A75D"
        />
        <DashboardStatCard
          title="Completed Consults"
          value={completedCount}
          subtitle="Discharged today"
          icon={CheckCircle2}
          accentColor="#6E9878"
        />
        <DashboardStatCard
          title="Registered Patients"
          value={patients.length}
          subtitle="Clinic database"
          icon={Users}
          accentColor="#343A35"
        />
      </div>

      {/* Main Grid: Waiting Queue & Today's Appointments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Waiting Lounge Queue */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-[#D6B77A]" />
              <h3 className="text-base font-bold text-[#343A35]">Waiting Queue</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/receptionist/waiting-patients')}
            >
              Manage
            </Button>
          </div>

          <div className="space-y-3">
            {waitingQueue.slice(0, 3).map((item) => (
              <QueueCard
                key={item.tokenNumber}
                item={item}
                isServing={item.status === 'In Consultation'}
              />
            ))}
          </div>
        </div>

        {/* Today's Appointments */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-base font-bold text-[#343A35]">Today's Scheduled Patients</h3>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/receptionist/appointments')}
            >
              Full Schedule
            </Button>
          </div>

          <AppointmentTable
            appointments={appointments}
            loading={loading}
            showDoctor={true}
            role="receptionist"
            onViewDetails={(apt) => {
              navigate(`/receptionist/patient-history?patientId=${apt.patientId}`);
            }}
          />
        </div>
      </div>

      {/* Lower Row: Recently Registered Patients & Today Updated Medicines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Registered Patients */}
        <div className="card-clean p-5 bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-sm font-bold text-[#343A35]">Recently Registered Patients</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/receptionist/patient-history')}
            >
              Directory
            </Button>
          </div>

          <div className="divide-y divide-[#E8E7DF]">
            {patients.slice(0, 4).map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#343A35]">{p.name}</p>
                  <p className="text-[11px] text-[#858A83]">
                    {p.id} • {p.age}y / {p.gender} • {p.phone}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/receptionist/patient-history?patientId=${p.id}`)}
                >
                  Lookup
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Prescribed Medicines for Pharmacy */}
        <div className="card-clean p-5 bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-sm font-bold text-[#343A35]">Today's Prescribed Medicines</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/receptionist/today-medicines')}
            >
              Pharmacy View
            </Button>
          </div>

          <div className="divide-y divide-[#E8E7DF]">
            {todayMedicines.slice(0, 4).map((m) => (
              <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#343A35]">{m.medicineName}</p>
                  <p className="text-[11px] text-[#858A83]">
                    Patient: {m.patientName} ({m.patientId})
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-medium text-[#78927C]">{m.dosage}</span>
                  <span className="text-[11px] text-[#858A83] block">{m.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;
