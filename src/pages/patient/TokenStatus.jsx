import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { useClinic } from '../../context/ClinicContext';
import { Ticket, Clock, Users, CheckCircle2, RotateCw, Volume2, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const TokenStatus = () => {
  const { servingToken } = useClinic();
  const [patientToken, setPatientToken] = useState('03');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Compute tokens ahead
  const currentNum = parseInt(servingToken, 10) || 2;
  const myNum = parseInt(patientToken, 10) || 3;
  const patientsAhead = Math.max(0, myNum - currentNum);
  const estimatedMins = patientsAhead * 12; // 12 mins per patient

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Live queue status synced!');
    }, 350);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live OPD Queue & Token Tracker"
        description="Real-time sequential token tracking with estimated consultation waiting time."
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={RotateCw}
            loading={isRefreshing}
            onClick={handleRefresh}
          >
            Sync Status
          </Button>
        }
      />

      {/* Main Dual Token Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Your Token Card */}
        <div className="card-clean p-8 bg-white text-center border-2 border-[#78927C] shadow-soft flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-3 py-1 rounded-full">
              Your OPD Queue Token
            </span>
            <div className="text-6xl sm:text-7xl font-black font-mono text-[#343A35] my-4">
              #{patientToken}
            </div>
            <h3 className="text-base font-bold text-[#343A35]">Aarav Patel (PAT-4081)</h3>
            <p className="text-xs text-[#858A83] mt-1">
              Dr. Vikramaditya Sharma • Internal Medicine OPD
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E8E7DF] flex items-center justify-around text-xs">
            <div>
              <span className="text-[#858A83] block">Patients Ahead</span>
              <span className="text-lg font-bold text-[#343A35]">{patientsAhead}</span>
            </div>
            <div className="h-6 w-px bg-[#E8E7DF]" />
            <div>
              <span className="text-[#858A83] block">Est. Wait Time</span>
              <span className="text-lg font-bold text-[#D6B77A]">{estimatedMins} mins</span>
            </div>
          </div>
        </div>

        {/* Current Serving Card */}
        <div className="card-clean p-8 bg-[#F7F6F0] text-center border border-[#E8E7DF] flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a7332] bg-[#fbf4e8] px-3 py-1 rounded-full">
              Now Serving in Room 101
            </span>
            <div className="text-6xl sm:text-7xl font-black font-mono text-[#78927C] my-4 animate-pulse">
              #{servingToken}
            </div>
            <h3 className="text-base font-bold text-[#343A35]">Ramesh Kulkarni</h3>
            <p className="text-xs text-[#858A83] mt-1">Consultation in progress (approx 6 mins left)</p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E8E7DF] text-xs text-[#858A83] flex items-center justify-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6E9878] animate-ping" />
            <span className="font-semibold text-[#343A35]">Live Doctor Room Heartbeat</span>
          </div>
        </div>
      </div>

      {/* Sequential Token Queue Timeline */}
      <div className="card-clean p-6 bg-white space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#858A83] pb-2 border-b border-[#E8E7DF]">
          Sequential Token Lineup: 01, 02, 03, 04, 05...
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl border border-[#E8E7DF] bg-[#F7F6F0] text-center opacity-60">
            <span className="text-xs font-mono font-bold text-[#858A83]">Token #01</span>
            <p className="text-[11px] font-semibold text-[#343A35] mt-1">Completed</p>
            <p className="text-[10px] text-[#858A83]">09:30 AM</p>
          </div>

          <div className="p-3.5 rounded-xl border-2 border-[#D6B77A] bg-[#fbf8f2] text-center shadow-xs">
            <span className="text-xs font-mono font-bold text-[#343A35]">Token #02</span>
            <p className="text-[11px] font-bold text-[#D6B77A] mt-1">In Chamber</p>
            <p className="text-[10px] text-[#858A83]">Current</p>
          </div>

          <div className="p-3.5 rounded-xl border-2 border-[#78927C] bg-[#E5EAE1]/50 text-center shadow-xs">
            <span className="text-xs font-mono font-bold text-[#78927C]">Token #03 (YOU)</span>
            <p className="text-[11px] font-bold text-[#78927C] mt-1">Next in Line</p>
            <p className="text-[10px] text-[#858A83]">~12 mins</p>
          </div>

          <div className="p-3.5 rounded-xl border border-[#E8E7DF] bg-white text-center">
            <span className="text-xs font-mono font-bold text-[#858A83]">Token #04</span>
            <p className="text-[11px] font-medium text-[#343A35] mt-1">In Lounge</p>
            <p className="text-[10px] text-[#858A83]">~24 mins</p>
          </div>

          <div className="p-3.5 rounded-xl border border-[#E8E7DF] bg-white text-center">
            <span className="text-xs font-mono font-bold text-[#858A83]">Token #05</span>
            <p className="text-[11px] font-medium text-[#343A35] mt-1">Scheduled</p>
            <p className="text-[10px] text-[#858A83]">04:30 PM</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenStatus;
