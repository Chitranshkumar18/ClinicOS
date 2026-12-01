import api from './api';

export const labReportService = {
  getAllReports: async () => {
    const res = await api.get('/lab-reports/clinic');
    return res.data?.data || [];
  },

  getPatientReports: async () => {
    const res = await api.get('/lab-reports/patient');
    return res.data?.data || [];
  },

  uploadReport: async (reportData) => {
    const res = await api.post('/lab-reports/upload', reportData);
    return res.data?.data;
  },
};
