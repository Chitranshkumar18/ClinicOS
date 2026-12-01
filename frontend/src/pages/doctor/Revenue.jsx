import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DashboardStatCard from '../../components/common/DashboardStatCard';
import { billingService } from '../../services/billingService';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  IndianRupee,
  TrendingUp,
  CreditCard,
  QrCode,
  Banknote,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Revenue = () => {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const data = await billingService.getAllInvoices();
        setInvoices(data || []);
      } catch {
        setInvoices([]);
      }
    };
    loadInvoices();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const monthPrefix = todayStr.slice(0, 7);

  const dailyRevenue = invoices
    .filter((i) => (i.createdAt || '').startsWith(todayStr))
    .reduce((sum, i) => sum + (i.paidAmount || 0), 0);

  const monthlyRevenue = invoices
    .filter((i) => (i.createdAt || '').startsWith(monthPrefix))
    .reduce((sum, i) => sum + (i.paidAmount || 0), 0);

  const avgFee =
    invoices.length > 0
      ? Math.round(invoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0) / invoices.length)
      : 0;

  const upiTotal = invoices
    .filter((i) => i.paymentMethod === 'UPI')
    .reduce((sum, i) => sum + (i.paidAmount || 0), 0);
  const cardTotal = invoices
    .filter((i) => i.paymentMethod === 'Card')
    .reduce((sum, i) => sum + (i.paidAmount || 0), 0);
  const cashTotal = invoices
    .filter((i) => i.paymentMethod === 'Cash')
    .reduce((sum, i) => sum + (i.paidAmount || 0), 0);
  const totalCollected = upiTotal + cardTotal + cashTotal;

  const pct = (val) => (totalCollected > 0 ? `${Math.round((val / totalCollected) * 100)}%` : '0%');
  const chartData = [{ day: 'Today', revenue: dailyRevenue }];

  return (
    <div className="space-y-6">
      <PageHeader
        title="OPD Financial Analytics & Collections"
        description="Summary of doctor consultation fees, diagnostic additions and collections."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DashboardStatCard
          title="Daily Collection"
          value={formatCurrency(dailyRevenue)}
          subtitle="Collected today"
          icon={IndianRupee}
          accentColor="#78927C"
        />
        <DashboardStatCard
          title="Monthly OPD Gross"
          value={formatCurrency(monthlyRevenue)}
          subtitle="Current calendar month"
          icon={TrendingUp}
          accentColor="#D6B77A"
        />
        <DashboardStatCard
          title="Average Consult Fee"
          value={formatCurrency(avgFee)}
          subtitle="Per invoice average"
          icon={Calendar}
          accentColor="#858A83"
        />
      </div>

      <div className="card-clean p-6 bg-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
          <div>
            <h3 className="text-sm font-bold text-[#343A35]">Revenue Trend</h3>
            <p className="text-xs text-[#858A83]">Recorded clinic collections</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E7DF" vertical={false} />
              <XAxis dataKey="day" stroke="#858A83" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#858A83"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(val) => [formatCurrency(val), 'Revenue']}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E8E7DF',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="revenue" fill="#78927C" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">UPI / QR Collections</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(upiTotal)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#78927C]">{pct(upiTotal)}</span>
        </div>

        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">Card Payments</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(cardTotal)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#D6B77A]">{pct(cardTotal)}</span>
        </div>

        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F7F6F0] text-[#343A35] flex items-center justify-center border border-[#E8E7DF]">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">Cash at Front Desk</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(cashTotal)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#858A83]">{pct(cashTotal)}</span>
        </div>
      </div>
    </div>
  );
};

export default Revenue;
