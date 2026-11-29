import api from './api';
import { mockAppointments, mockWaitingQueue } from '../data/mockData';

let appointmentsData = [...mockAppointments];
let waitingQueueData = [...mockWaitingQueue];

export const appointmentService = {
  getAllAppointments: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return appointmentsData;
  },

  getTodayAppointments: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return appointmentsData.filter((apt) => apt.date === '2026-11-29');
  },

  getWaitingPatients: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return waitingQueueData;
  },

  getUpcomingAppointments: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return appointmentsData.filter((apt) => apt.date >= '2026-11-29' && apt.status === 'Scheduled');
  },

  getPatientAppointments: async (patientId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return appointmentsData.filter((apt) => !patientId || apt.patientId === patientId);
  },

  bookAppointment: async (appointmentData) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const tokenInt = appointmentsData.length + 1;
    const tokenNumber = tokenInt < 10 ? `0${tokenInt}` : `${tokenInt}`;
    const newAppointment = {
      id: `APT-${1000 + appointmentsData.length + 1}`,
      tokenNumber,
      status: 'Scheduled',
      tokenStatus: 'Pending',
      paymentStatus: 'Pending',
      ...appointmentData,
    };
    appointmentsData = [newAppointment, ...appointmentsData];
    return newAppointment;
  },

  updateAppointmentStatus: async (id, status) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    appointmentsData = appointmentsData.map((apt) => (apt.id === id ? { ...apt, status } : apt));
    return { success: true, id, status };
  },

  rescheduleAppointment: async (id, { date, time }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    appointmentsData = appointmentsData.map((apt) =>
      apt.id === id ? { ...apt, date, time, status: 'Scheduled' } : apt
    );
    return { success: true, id, date, time };
  },
};
