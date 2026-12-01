import api from './api';

export const appointmentService = {
  getAllAppointments: async (role = 'doctor') => {
    const endpoint =
      role === 'patient'
        ? '/appointments/patient'
        : role === 'receptionist'
        ? '/appointments/clinic'
        : '/appointments/doctor';
    const res = await api.get(endpoint);
    return res.data?.data || [];
  },

  getTodayAppointments: async (role = 'doctor') => {
    const list = await appointmentService.getAllAppointments(role);
    const today = new Date().toISOString().split('T')[0];
    return list.filter((apt) => (apt.appointmentDate || apt.date || '').startsWith(today));
  },

  getWaitingPatients: async (role = 'doctor') => {
    const endpoint = role === 'patient' ? '/queue/patient' : '/queue/doctor';
    const res = await api.get(endpoint);
    return res.data?.data || [];
  },

  getUpcomingAppointments: async (role = 'doctor') => {
    const list = await appointmentService.getAllAppointments(role);
    return list.filter((apt) => !['Completed', 'Cancelled'].includes(apt.status));
  },

  getPatientAppointments: async () => {
    const res = await api.get('/appointments/patient');
    return res.data?.data || [];
  },

  bookAppointment: async (appointmentData) => {
    const res = await api.post('/appointments', appointmentData);
    return res.data?.data;
  },

  updateAppointmentStatus: async (id, status) => {
    const res = await api.patch(`/queue/${id}/status`, { status });
    return res.data?.data;
  },

  rescheduleAppointment: async (id, { date, time }) => {
    const res = await api.patch(`/appointments/${id}/reschedule`, {
      appointmentDate: date,
      appointmentTime: time,
    });
    return res.data?.data;
  },

  cancelAppointment: async (id) => {
    const res = await api.patch(`/appointments/${id}/cancel`);
    return res.data?.data;
  },
};
