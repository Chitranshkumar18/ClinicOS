import api from './api';
import { mockBillings } from '../data/mockData';

let billingsData = [...mockBillings];

export const billingService = {
  getAllInvoices: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return billingsData;
  },

  getInvoiceById: async (invoiceNumber) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return billingsData.find((b) => b.invoiceNumber === invoiceNumber) || billingsData[0];
  },

  createInvoice: async (data) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const newInvoice = {
      invoiceNumber: `INV-2026-${1050 + billingsData.length + 1}`,
      date: new Date().toISOString().split('T')[0],
      ...data,
    };
    billingsData = [newInvoice, ...billingsData];
    return newInvoice;
  },

  updatePaymentStatus: async (invoiceNumber, status, paymentMethod) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    billingsData = billingsData.map((inv) =>
      inv.invoiceNumber === invoiceNumber
        ? { ...inv, paymentStatus: status, paymentMethod: paymentMethod || inv.paymentMethod }
        : inv
    );
    return { success: true };
  },
};
