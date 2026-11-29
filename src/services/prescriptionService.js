import api from './api';
import { mockPrescriptions } from '../data/mockData';

let prescriptionsData = [...mockPrescriptions];

export const prescriptionService = {
  getAllPrescriptions: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return prescriptionsData;
  },

  getPrescriptionById: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return prescriptionsData.find((rx) => rx.id === id) || prescriptionsData[0];
  },

  getPatientPrescriptions: async (patientId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return prescriptionsData.filter((rx) => !patientId || rx.patientId === patientId);
  },

  createPrescription: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const newRx = {
      id: `RX-${9080 + prescriptionsData.length + 1}`,
      prescriptionNumber: `RX/2026/09${80 + prescriptionsData.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      ...data,
    };
    prescriptionsData = [newRx, ...prescriptionsData];
    return newRx;
  },

  getTodayUpdatedMedicines: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    // Flatten today's medicines
    const todayList = [];
    prescriptionsData.forEach((rx) => {
      rx.medicines.forEach((med) => {
        todayList.push({
          id: `${rx.id}-${med.id}`,
          patientName: rx.patientName,
          patientId: rx.patientId,
          medicineName: med.name,
          composition: med.composition,
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration,
          doctorName: rx.doctorName,
          prescribedDate: rx.date,
        });
      });
    });
    return todayList;
  },
};
