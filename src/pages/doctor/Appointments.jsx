import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Dropdown from '../../components/common/Dropdown';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { Calendar, Filter, Plus } from 'lucide-react';

const DoctorAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApts = async () => {
      try {
        setLoading(true);
        const data = await appointmentService.getAllAppointments();
        setAppointments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApts();
  }, []);

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.patientName.toLowerCase().includes(search.toLowerCase()) ||
      apt.patientId.toLowerCase().includes(search.toLowerCase()) ||
      (apt.tokenNumber && apt.tokenNumber.includes(search));
    const matchesStatus =
      statusFilter === 'ALL' || apt.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Consultations & Appointments"
        description="Filter by date, token, and status to oversee OPD appointments."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/doctor/consultation')}
          >
            Start Walk-in Consult
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="card-clean p-4 bg-white flex flex-col sm:flex-row items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by patient name, ID or token #..."
          className="flex-1"
        />

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Dropdown
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'Waiting', label: 'Waiting' },
              { value: 'In Consultation', label: 'In Consultation' },
              { value: 'Scheduled', label: 'Scheduled' },
              { value: 'Completed', label: 'Completed' },
            ]}
            className="w-44"
          />
        </div>
      </div>

      {/* Appointment Table */}
      <AppointmentTable
        appointments={filteredAppointments}
        loading={loading}
        showDoctor={false}
        role="doctor"
        onConsult={(apt) => {
          navigate(`/doctor/consultation?patientId=${apt.patientId}&appointmentId=${apt.id}`);
        }}
        onViewDetails={(apt) => {
          navigate(`/doctor/patients/history?patientId=${apt.patientId}`);
        }}
      />
    </div>
  );
};

export default DoctorAppointments;
