export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidIndianMobile = (phone) => {
  return /^(?:\+91|91)?[6789]\d{9}$/.test(phone.replace(/[\s-]/g, ''));
};

export const isValidPin = (pin) => {
  return /^\d{6}$/.test(pin);
};
