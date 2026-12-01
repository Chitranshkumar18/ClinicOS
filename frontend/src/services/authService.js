import api from './api';
import { mockDoctors, mockPatients } from '../data/mockData';
import { isValidEmail, isValidPin } from '../utils/validators';

export const authService = {
  // Doctor Auth Simulation
  loginDoctor: async (credentials) => {
    // In future: return (await api.post('/auth/doctor/login', credentials)).data;
    await new Promise((resolve) => setTimeout(resolve, 350));
    const doctor = mockDoctors[0];
    return {
      user: { ...doctor, role: 'doctor' },
      token: 'mock-jwt-doctor-token-clinicos',
    };
  },

  registerDoctor: async (data) => {
    // In future: return (await api.post('/auth/doctor/register', data)).data;
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      success: true,
      message: 'Doctor account registered successfully.',
      doctor: { ...mockDoctors[0], ...data, role: 'doctor' },
    };
  },

  // Patient Auth Simulation
  loginPatient: async (credentials) => {
    // In future: return (await api.post('/auth/patient/login', credentials)).data;
    await new Promise((resolve) => setTimeout(resolve, 350));
    const patient = mockPatients[0];
    return {
      user: { ...patient, role: 'patient' },
      token: 'mock-jwt-patient-token-clinicos',
    };
  },

  registerPatient: async (data) => {
    // In future: return (await api.post('/auth/patient/register', data)).data;
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      success: true,
      message: 'Patient registered successfully.',
      patient: { ...mockPatients[0], ...data, role: 'patient' },
    };
  },

  // Receptionist Code Login
  loginReceptionist: async ({ clinicEmail, accessCode }) => {
    // In future: return (await api.post('/auth/receptionist/login', { clinicEmail, accessCode })).data;
    await new Promise((resolve) => setTimeout(resolve, 350));
    if (!isValidEmail((clinicEmail || '').trim())) {
      throw new Error('Please enter a valid doctor or clinic email.');
    }
    if (!isValidPin(accessCode || '')) {
      throw new Error('Access code must contain exactly 6 numeric digits.');
    }
    return {
      user: {
        id: 'REC-201',
        name: 'Sunita Sharma (Front Desk)',
        clinicEmail: clinicEmail.trim(),
        clinicName: 'Aura Care Super Speciality Clinic',
        role: 'receptionist',
      },
      token: 'mock-jwt-receptionist-token-clinicos',
    };
  },

  // OTP Verification
  verifyOtp: async ({ target, otp }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    if (otp === '123456' || otp.length === 6) {
      return { success: true, message: 'OTP verified successfully.' };
    }
    throw new Error('Invalid OTP code. For preview use 123456.');
  },
};
