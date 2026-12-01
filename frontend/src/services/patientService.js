import api from './api';

export const patientService = {
  getAllPatients: async () => {
    const res = await api.get('/patients');
    return res.data?.data || [];
  },

  getPatientById: async (id) => {
    const res = await api.get(`/patients/${id}`);
    return res.data?.data || null;
  },

  registerPatient: async (data) => {
    const res = await api.post('/auth/patient/register', data);
    return res.data?.data;
  },

  updatePatient: async (data) => {
    const res = await api.patch('/patient/profile', data);
    return res.data?.data;
  },
};
