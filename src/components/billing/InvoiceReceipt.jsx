import React from 'react';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const InvoiceReceipt = ({ invoice }) => {
  if (!invoice) return null;
  return (
    <div className="p-6 bg-white border border-[#E8E7DF] rounded-xl text-xs space-y-3">
      <div className="flex justify-between font-bold">
        <span>Invoice #{invoice.invoiceNumber}</span>
        <span>{formatDate(invoice.date)}</span>
      </div>
      <div className="flex justify-between text-sm font-bold text-[#78927C]">
        <span>Total Amount</span>
        <span>{formatCurrency(invoice.totalAmount)}</span>
      </div>
    </div>
  );
};

export default InvoiceReceipt;
