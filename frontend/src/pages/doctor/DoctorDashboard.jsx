import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  IndianRupee,
  ArrowRight,
  FileText,
  QrCode,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardStatCard from '../../components/common/DashboardStatCard';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import QueueCard from '../../components/appointments/QueueCard';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { appointmentService } from '../../services/appointmentService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatCurrency';

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { currentUser, currentClinic } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [waitingQueue, setWaitingQueue] = useState([]);
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    completedConsultations: 0,
    waitingPatients: 0,
    dailyRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [dashRes, todayApts, queue] = await Promise.allSettled([
          api.get('/doctor/dashboard'),
          appointmentService.getTodayAppointments('doctor'),
          appointmentService.getWaitingPatients('doctor'),
        ]);

        if (dashRes.status === 'fulfilled' && dashRes.value?.data?.data) {
          const d = dashRes.value.data.data;
          setStats({
            todayAppointments: d.todayAppointments || 0,
            totalPatients: d.totalPatients || 0,
            completedConsultations: d.completedConsultations || 0,
            waitingPatients: d.waitingPatients || 0,
            dailyRevenue: d.dailyRevenue || 0,
          });
        }
        if (todayApts.status === 'fulfilled') setAppointments(todayApts.value || []);
        if (queue.status === 'fulfilled') setWaitingQueue(queue.value || []);
      } catch (err) {
        console.error('Failed to load doctor dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const completedCount =
    stats.completedConsultations || appointments.filter((a) => a.status === 'Completed').length;
  const waitingCount = stats.waitingPatients || waitingQueue.length;
  const statusDistribution = [
    { status: 'Completed', count: completedCount, fill: '#6E9878' },
    { status: 'Waiting', count: waitingCount, fill: '#D5A75D' },
    {
      status: 'Scheduled',
      count: Math.max(0, appointments.length - completedCount - waitingCount),
      fill: '#78927C',
    },
  ];
  const revenueTrend = [{ day: 'Today', revenue: stats.dailyRevenue }];

  return (
    <div className="space-y-6">
      <div className="card-clean p-6 bg-gradient-to-r from-white via-white to-[#E5EAE1]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-2.5 py-0.5 rounded-full">
            Active OPD Session
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#343A35] mt-1.5">
            Welcome back, {currentUser?.name || 'Doctor'}
          </h2>
          <p className="text-xs text-[#858A83] mt-1">
            {currentClinic?.name || currentUser?.clinicName || 'ClinicOS Practice'}
            {currentUser?.specialization ? ` • ${currentUser.specialization}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="champagne"
            size="sm"
            icon={QrCode}
            onClick={() => navigate('/doctor/qr-scanner')}
          >
            Scan Patient QR
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={FileText}
            onClick={() => navigate('/doctor/prescriptions')}
          >
            New Prescription
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <DashboardStatCard
          title="Today's Appointments"
          value={stats.todayAppointments || appointments.length}
          subtitle="Scheduled for OPD"
          icon={Calendar}
          accentColor="#78927C"
        />
        <DashboardStatCard
          title="Total Registered"
          value={stats.totalPatients}
          subtitle="Active clinic records"
          icon={Users}
          accentColor="#858A83"
        />
        <DashboardStatCard
          title="Completed"
          value={completedCount}
          subtitle="Consulted today"
          icon={CheckCircle2}
          accentColor="#6E9878"
        />
        <DashboardStatCard
          title="Waiting Patients"
          value={waitingCount}
          subtitle="Live lounge queue"
          icon={Clock}
          accentColor="#D5A75D"
        />
        <DashboardStatCard
          title="Daily OPD Revenue"
          value={formatCurrency(stats.dailyRevenue)}
          subtitle="Consultation + tests"
          icon={IndianRupee}
          accentColor="#D6B77A"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-clean p-5 lg:col-span-2 bg-white">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E8E7DF]">
            <div>
              <h3 className="text-sm font-bold text-[#343A35]">OPD Revenue Overview</h3>
              <p className="text-xs text-[#858A83]">Daily collections in INR (₹)</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-full bg-[#78927C]" />
              <span className="text-xs text-[#343A35] font-medium">Revenue</span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#78927C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#78927C" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E7DF" vertical={false} />
                <XAxis dataKey="day" stroke="#858A83" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#858A83"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(val), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E8E7DF',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(52, 58, 53, 0.08)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#78927C"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-clean p-5 bg-white">
          <div className="mb-4 pb-2 border-b border-[#E8E7DF]">
            <h3 className="text-sm font-bold text-[#343A35]">Today&apos;s OPD Status Breakdown</h3>
            <p className="text-xs text-[#858A83]">Consultation distribution</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val, name) => [`${val} Patients`, name]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E8E7DF',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {statusDistribution.map((item) => (
              <div key={item.status} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                <span className="text-[#858A83] truncate">{item.status}:</span>
                <span className="font-semibold text-[#343A35]">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-base font-bold text-[#343A35]">Waiting Lounge Queue</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/doctor/waiting-patients')}
            >
              Full Queue
            </Button>
          </div>

          <div className="space-y-3">
            {waitingQueue.length === 0 ? (
              <div className="card-clean p-5 bg-white text-xs text-[#858A83]">
                No patients currently waiting in the queue.
              </div>
            ) : (
              waitingQueue.slice(0, 3).map((item) => (
                <QueueCard
                  key={item._id || item.tokenNumber}
                  item={item}
                  isServing={item.status === 'In Consultation'}
                  onBeginConsultation={(q) => {
                    navigate(`/doctor/consultation?patientId=${q.patientId?._id || q.patientId}`);
                  }}
                />
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#78927C]" />
              <h3 className="text-base font-bold text-[#343A35]">Today&apos;s Scheduled Consultations</h3>
            </div>
            <Button
              variant="outline"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              onClick={() => navigate('/doctor/appointments')}
            >
              All Appointments
            </Button>
          </div>

          <AppointmentTable
            appointments={appointments}
            loading={loading}
            showDoctor={false}
            role="doctor"
            onConsult={(apt) => {
              navigate(
                `/doctor/consultation?patientId=${apt.patientId?._id || apt.patientId}&appointmentId=${apt._id || apt.id}`
              );
            }}
            onViewDetails={(apt) => {
              navigate(`/doctor/patients/history?patientId=${apt.patientId?._id || apt.patientId}`);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
