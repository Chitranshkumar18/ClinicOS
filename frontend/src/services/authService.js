import api, { clearCsrfToken, setCsrfToken } from './api';
import { isValidEmail, isValidPin } from '../utils/validators';

const extractAuthData = (response) => {
  const payload = response.data?.data || {};
  if (payload.csrfToken) {
    setCsrfToken(payload.csrfToken);
  }
  return payload;
};

export const authService = {
  // Doctor Auth
  loginDoctor: async ({ email, password }) => {
    const res = await api.post('/auth/doctor/login', {
      email: (email || '').trim(),
      password,
    });
    return extractAuthData(res);
  },

  registerDoctor: async (data) => {
    const res = await api.post('/auth/doctor/register', {
      clinicName: data.clinicName,
      doctorName: data.doctorName,
      email: (data.email || '').trim(),
      password: data.password,
      medicalRegistrationNumber: data.medicalRegistrationNumber || data.regNo,
      specialization: data.specialization,
      phone: data.phone || data.mobile,
      clinicAddress: data.clinicAddress,
    });
    return extractAuthData(res);
  },

  // Patient Auth
  loginPatient: async ({ email, phone, mobile, identifier, password }) => {
    const res = await api.post('/auth/patient/login', {
      identifier: (identifier || email || phone || mobile || '').trim(),
      password,
    });
    return extractAuthData(res);
  },

  registerPatient: async (data) => {
    const payload = {
      name: data.name,
      email: (data.email || '').trim(),
      phone: data.phone || data.mobile,
      password: data.password,
      gender: data.gender,
    };
    if (data.age !== undefined && data.age !== '') {
      payload.age = Number(data.age);
    }
    if (data.dateOfBirth) {
      payload.dateOfBirth = data.dateOfBirth;
    }

    const res = await api.post('/auth/patient/register', payload);
    return extractAuthData(res);
  },

  // Receptionist Access Code Login
  loginReceptionist: async ({ clinicEmail, accessCode }) => {
    const normalizedEmail = (clinicEmail || '').trim();
    if (!isValidEmail(normalizedEmail)) {
      throw new Error('Please enter a valid doctor or clinic email.');
    }
    if (!isValidPin(accessCode || '')) {
      throw new Error('Access code must contain exactly 6 numeric digits.');
    }

    const res = await api.post('/auth/receptionist/login', {
      clinicEmail: normalizedEmail,
      accessCode,
    });
    return extractAuthData(res);
  },

  // OTP Authentication
  sendOtp: async ({ identifier, target, role, purpose }) => {
    const res = await api.post('/auth/otp/send', {
      identifier: (identifier || target || '').trim(),
      role,
      purpose,
    });
    return res.data?.data || {};
  },

  verifyOtp: async ({ identifier, target, otp, role, purpose }) => {
    const res = await api.post('/auth/otp/verify', {
      identifier: (identifier || target || '').trim(),
      otp,
      role,
      purpose,
    });
    return extractAuthData(res);
  },

  // Password Recovery
  forgotPassword: async ({ email, role }) => {
    const res = await api.post('/auth/forgot-password', {
      email: (email || '').trim(),
      role,
    });
    return res.data;
  },

  resetPassword: async ({ email, role, otp, token, newPassword }) => {
    const res = await api.post('/auth/reset-password', {
      email: (email || '').trim(),
      role,
      otp,
      token,
      newPassword,
    });
    return res.data;
  },

  // Session Lifecycle
  getMe: async () => {
    const res = await api.get('/auth/me');
    return extractAuthData(res);
  },

  refreshSession: async () => {
    const res = await api.post('/auth/refresh');
    return extractAuthData(res);
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      clearCsrfToken();
    }
  },

  logoutAll: async () => {
    try {
      await api.post('/auth/logout-all');
    } finally {
      clearCsrfToken();
    }
  },

  // Doctor: Receptionist Access Code Management
  generateReceptionistAccessCode: async () => {
    const res = await api.post('/doctor/receptionist-access-codes');
    return res.data?.data || {};
  },

  getReceptionistAccessCodeStatus: async () => {
    const res = await api.get('/doctor/receptionist-access-codes/status');
    return res.data?.data || {};
  },

  revokeReceptionistAccessCode: async () => {
    const res = await api.patch('/doctor/receptionist-access-codes/revoke');
    return res.data;
  },
};
