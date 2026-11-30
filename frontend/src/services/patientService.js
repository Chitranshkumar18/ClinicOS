import api from './api';
import { mockPatients } from '../data/mockData';

let patientsData = [...mockPatients];

export const patientService = {
  getAllPatients: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return patientsData;
  },

  getPatientById: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return patientsData.find((p) => p.id === id) || patientsData[0];
  },

  registerPatient: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newPatient = {
      id: `PAT-${4080 + patientsData.length + 1}`,
      registeredDate: new Date().toISOString().split('T')[0],
      totalVisits: 1,
      ...data,
    };
    patientsData = [newPatient, ...patientsData];
    return newPatient;
  },

  updatePatient: async (id, data) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    patientsData = patientsData.map((p) => (p.id === id ? { ...p, ...data } : p));
    return { success: true };
  },
};
