import React from 'react';
import PageHeader from '../../components/common/PageHeader';
import DashboardStatCard from '../../components/common/DashboardStatCard';
import { mockRevenueStats } from '../../data/mockData';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  IndianRupee,
  TrendingUp,
  CreditCard,
  QrCode,
  Banknote,
  Calendar,
  Download,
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
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

const Revenue = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="OPD Financial Analytics & Collections"
        description="Comprehensive summary of doctor consultation fees, diagnostic additions and daily collections."
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={() => toast.success('Exporting monthly revenue ledger (CSV simulation)...')}
          >
            Export Ledger
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DashboardStatCard
          title="Daily Collection"
          value={formatCurrency(mockRevenueStats.dailyRevenue)}
          subtitle="Collected today"
          icon={IndianRupee}
          accentColor="#78927C"
          trend={{ direction: 'up', value: '+14%' }}
        />
        <DashboardStatCard
          title="Monthly OPD Gross"
          value={formatCurrency(mockRevenueStats.monthlyRevenue)}
          subtitle="Current calendar month"
          icon={TrendingUp}
          accentColor="#D6B77A"
          trend={{ direction: 'up', value: '+18%' }}
        />
        <DashboardStatCard
          title="Average Consult Fee"
          value={formatCurrency(800)}
          subtitle="Per patient ticket size"
          icon={Calendar}
          accentColor="#858A83"
        />
      </div>

      {/* Bar Chart for Day-wise Breakdown */}
      <div className="card-clean p-6 bg-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E8E7DF]">
          <div>
            <h3 className="text-sm font-bold text-[#343A35]">Daily Revenue Trend (7 Days)</h3>
            <p className="text-xs text-[#858A83]">Gross collections across previous week</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mockRevenueStats.weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E7DF" vertical={false} />
              <XAxis dataKey="day" stroke="#858A83" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#858A83"
                fontSize={11}
                tickLine={false}
                tickFormatter={(v) => `₹${v / 1000}k`}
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

      {/* Breakdown by Payment Channel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">UPI / QR Collections</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(12450)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#78927C]">68%</span>
        </div>

        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#fbf4e8] text-[#D6B77A] flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">POS Card Machine</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(4800)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#D6B77A]">26%</span>
        </div>

        <div className="card-clean p-5 bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F7F6F0] text-[#343A35] flex items-center justify-center border border-[#E8E7DF]">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#858A83]">Cash at Front Desk</p>
              <h4 className="text-lg font-bold text-[#343A35]">{formatCurrency(1200)}</h4>
            </div>
          </div>
          <span className="text-xs font-bold text-[#858A83]">6%</span>
        </div>
      </div>
    </div>
  );
};

export default Revenue;
