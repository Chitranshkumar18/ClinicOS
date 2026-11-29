import api from './api';
import { mockLabReports } from '../data/mockData';

let labReportsData = [...mockLabReports];

export const labReportService = {
  getAllReports: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return labReportsData;
  },

  getPatientReports: async (patientId) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return labReportsData.filter((r) => !patientId || r.patientId === patientId);
  },

  uploadReport: async (reportData) => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const newReport = {
      id: `LAB-${5500 + labReportsData.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      fileSize: '1.2 MB',
      fileType: 'application/pdf',
      status: 'Uploaded & Awaiting Review',
      ...reportData,
    };
    labReportsData = [newReport, ...labReportsData];
    return newReport;
  },
};
