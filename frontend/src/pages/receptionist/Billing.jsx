import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { useReactToPrint } from 'react-to-print';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import { billingService } from '../../services/billingService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import {
  Printer,
} from 'lucide-react';

const Billing = () => {
  const { currentClinic } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const invoicePrintRef = useRef(null);

  const handlePrintInvoice = useReactToPrint({
    contentRef: invoicePrintRef,
    documentTitle: `Invoice_${selectedInvoice?.invoiceNumber || 'OPD'}`,
  });

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const data = await billingService.getAllInvoices();
      setInvoices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleViewInvoice = (inv) => {
    setSelectedInvoice(inv);
    setIsPrintModalOpen(true);
  };

  const handleCollectPayment = async (inv) => {
    await billingService.updatePaymentStatus(inv.invoiceNumber, 'Paid', 'UPI / QR');
    toast.success(`Payment collected for ${inv.invoiceNumber}! Status updated to Paid.`);
    fetchInvoices();
  };

  const columns = [
    {
      header: 'Invoice #',
      key: 'invoiceNumber',
      className: 'font-mono font-bold text-[#78927C]',
    },
    {
      header: 'Patient Info',
      key: 'patientName',
      render: (inv) => (
        <div>
          <p className="font-semibold text-sm text-[#343A35]">{inv.patientName}</p>
          <p className="text-xs text-[#858A83] font-mono">{inv.patientId}</p>
        </div>
      ),
    },
    {
      header: 'Consultant',
      key: 'doctorName',
      render: (inv) => <span className="text-xs text-[#343A35] font-medium">{inv.doctorName}</span>,
    },
    {
      header: 'Date',
      key: 'date',
      render: (inv) => <span className="text-xs text-[#858A83]">{formatDate(inv.date)}</span>,
    },
    {
      header: 'Amount',
      key: 'totalAmount',
      align: 'right',
      render: (inv) => (
        <span className="font-bold text-sm text-[#343A35]">
          {formatCurrency(inv.totalAmount)}
        </span>
      ),
    },
    {
      header: 'Method',
      key: 'paymentMethod',
      render: (inv) => <span className="text-xs text-[#858A83]">{inv.paymentMethod}</span>,
    },
    {
      header: 'Status',
      key: 'paymentStatus',
      align: 'center',
      render: (inv) => <StatusBadge status={inv.paymentStatus} />,
    },
    {
      header: 'Action',
      key: 'action',
      align: 'right',
      render: (inv) => (
        <div className="flex items-center justify-end gap-1.5">
          {inv.paymentStatus === 'Pending' && (
            <Button
              variant="champagne"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleCollectPayment(inv);
              }}
            >
              Collect
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            icon={Printer}
            onClick={(e) => {
              e.stopPropagation();
              handleViewInvoice(inv);
            }}
          >
            Invoice
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="OPD Billing & Payment Invoices"
        description="Generate, collect and print physical fee receipts for consultations and in-clinic diagnostics."
      />

      <DataTable
        columns={columns}
        data={invoices}
        loading={loading}
        emptyMessage="No billing records found."
      />

      {/* Printable Invoice Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          title={`OPD Receipt: ${selectedInvoice.invoiceNumber}`}
          size="md"
        >
          <div className="space-y-4">
            {/* Printable Container */}
            <div
              ref={invoicePrintRef}
              className="p-6 bg-white border border-[#E8E7DF] rounded-xl text-xs text-[#343A35] space-y-4"
            >
              <div className="flex justify-between items-start pb-4 border-b border-[#E8E7DF]">
                <div>
                  <h3 className="font-bold text-sm text-[#343A35]">
                    {currentClinic?.name || 'Clinic Invoice'}
                  </h3>
                  <p className="text-[10px] text-[#858A83]">
                    {currentClinic?.address?.street || ''}
                    {currentClinic?.phone ? ` • Phone: ${currentClinic.phone}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-sm text-[#78927C]">
                    {selectedInvoice.invoiceNumber}
                  </span>
                  <p className="text-[10px] text-[#858A83] mt-0.5">
                    Date: {formatDate(selectedInvoice.date)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 py-2 border-b border-[#E8E7DF]">
                <div>
                  <span className="text-[10px] text-[#858A83] block uppercase font-bold">
                    Billed To:
                  </span>
                  <span className="font-bold text-[#343A35]">{selectedInvoice.patientName}</span>
                  <p className="text-[10px] text-[#858A83]">ID: {selectedInvoice.patientId}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#858A83] block uppercase font-bold">
                    Doctor / Dept:
                  </span>
                  <span className="font-semibold text-[#343A35]">{selectedInvoice.doctorName}</span>
                  <p className="text-[10px] text-[#858A83]">General OPD</p>
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-2 py-2 border-b border-[#E8E7DF]">
                <div className="flex justify-between font-semibold text-[#343A35]">
                  <span>Doctor Consultation Fee</span>
                  <span>{formatCurrency(selectedInvoice.consultationFee)}</span>
                </div>
                {selectedInvoice.additionalCharges?.map((item, i) => (
                  <div key={i} className="flex justify-between text-[#858A83]">
                    <span>{item.description}</span>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between font-bold text-sm text-[#343A35]">
                  <span>Total Amount Billed</span>
                  <span>{formatCurrency(selectedInvoice.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-[#858A83]">
                  <span>Payment Method: {selectedInvoice.paymentMethod}</span>
                  <span className="font-bold text-[#6E9878]">Status: {selectedInvoice.paymentStatus}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E8E7DF] text-center text-[10px] text-[#858A83]">
                Thank you for visiting {currentClinic?.name || 'our clinic'}. Get well soon!
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setIsPrintModalOpen(false)}>
                Close
              </Button>
              <Button variant="primary" size="sm" icon={Printer} onClick={handlePrintInvoice}>
                Print Receipt
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Billing;
