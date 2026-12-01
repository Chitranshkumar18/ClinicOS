import api from './api';

export const billingService = {
  getAllInvoices: async () => {
    const res = await api.get('/billing/clinic');
    return res.data?.data || [];
  },

  getPatientInvoices: async () => {
    const res = await api.get('/billing/patient');
    return res.data?.data || [];
  },

  getInvoiceById: async (invoiceId) => {
    const res = await api.get(`/billing/${invoiceId}`);
    return res.data?.data || null;
  },

  createInvoice: async (data) => {
    const res = await api.post('/billing', data);
    return res.data?.data;
  },

  updatePaymentStatus: async (invoiceId, amount, paymentMethod) => {
    const res = await api.patch(`/billing/${invoiceId}/payment`, {
      amount,
      paymentMethod,
    });
    return res.data?.data;
  },
};
