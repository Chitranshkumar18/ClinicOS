export const ROLES = {
  DOCTOR: 'doctor',
  RECEPTIONIST: 'receptionist',
  PATIENT: 'patient',
};

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'Scheduled',
  WAITING: 'Waiting',
  IN_CONSULTATION: 'In Consultation',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const TOKEN_STATUS = {
  PENDING: 'Pending',
  SERVING: 'Serving',
  COMPLETED: 'Completed',
  SKIPPED: 'Skipped',
};

export const PAYMENT_STATUS = {
  PAID: 'Paid',
  PENDING: 'Pending',
  REFUNDED: 'Refunded',
};

export const PAYMENT_METHODS = {
  UPI: 'UPI / QR',
  CARD: 'Credit / Debit Card',
  CASH: 'Cash',
  NET_BANKING: 'Net Banking',
};

export const SPECIALIZATIONS = [
  'General Medicine',
  'Cardiology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Gynecology & Obstetrics',
  'Neurology',
  'ENT (Otolaryngology)',
  'Ophthalmology',
  'Psychiatry',
];

export const CLINIC_INFO = {
  name: 'Aura Care Super Speciality Clinic',
  doctorName: 'Dr. Vikramaditya Sharma, MD (Internal Med)',
  regNo: 'MCI-2014-984210',
  phone: '+91 98230 45812',
  email: 'care@auraclinic.in',
  address: 'Plot 42, Sector 14, Ring Road, Indiranagar, Bengaluru, Karnataka 560038',
  timing: 'Mon - Sat: 09:00 AM - 08:00 PM',
};
