import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import AppointmentTable from '../../components/appointments/AppointmentTable';
import { appointmentService } from '../../services/appointmentService';

const UpcomingAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        setLoading(true);
        const data = await appointmentService.getUpcomingAppointments();
        setAppointments(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUpcoming();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upcoming Scheduled Consultations"
        description="Future booked slots across upcoming clinical OPD days."
      />

      <AppointmentTable
        appointments={appointments}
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

export default UpcomingAppointments;
