import api from './api';

export const prescriptionService = {
  getAllPrescriptions: async () => {
    const res = await api.get('/prescriptions/doctor');
    return res.data?.data || [];
  },

  getPrescriptionById: async (id) => {
    const res = await api.get(`/prescriptions/${id}`);
    return res.data?.data || null;
  },

  getPatientPrescriptions: async () => {
    const res = await api.get('/prescriptions/patient');
    return res.data?.data || [];
  },

  createPrescription: async (data) => {
    const res = await api.post('/prescriptions', data);
    return res.data?.data;
  },

  getTodayUpdatedMedicines: async () => {
    const res = await api.get('/prescriptions/doctor');
    const prescriptions = res.data?.data || [];
    const todayList = [];
    prescriptions.forEach((rx) => {
      (rx.medicines || []).forEach((med, idx) => {
        todayList.push({
          id: `${rx._id || rx.id}-${idx}`,
          patientName: rx.patientId?.name || rx.patientName || '',
          patientId: rx.patientId?._id || rx.patientId || '',
          medicineName: med.name,
          composition: med.composition || '',
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration,
          doctorName: rx.doctorId?.name || rx.doctorName || '',
          prescribedDate: rx.createdAt || rx.date,
        });
      });
    });
    return todayList;
  },
};
