import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import QueueCard from '../../components/appointments/QueueCard';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { useClinic } from '../../context/ClinicContext';
import { Clock, Ticket, CheckCircle2, RotateCw, Volume2 } from 'lucide-react';

const ReceptionistWaitingPatients = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const { servingToken, advanceToken } = useClinic();

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const data = await appointmentService.getWaitingPatients();
      setQueue(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleAnnounceToken = (token) => {
    toast.success(`Broadcasting OPD announcement: "Token #${token}, please proceed to Room 1"`);
    advanceToken(token);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live OPD Waiting Lounge & Token Queue"
        description="Monitor sequential token status (01, 02, 03...), waiting durations and lounge announcements."
        actions={
          <Button
            variant="outline"
            size="sm"
            icon={RotateCw}
            onClick={() => {
              fetchQueue();
              toast.success('Queue refreshed');
            }}
          >
            Refresh
          </Button>
        }
      />

      {/* Serving Now Banner Card */}
      <div className="card-clean p-6 bg-white border-2 border-[#D6B77A]/40 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-[#D6B77A] text-[#343A35] flex flex-col items-center justify-center font-mono font-black text-2xl shadow-sm shrink-0">
            <span className="text-[10px] tracking-wider uppercase font-bold opacity-80">Serving</span>
            <span>#{servingToken}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#9a7332] bg-[#fbf4e8] px-2 py-0.5 rounded-full">
              In Consultation Chamber
            </span>
            <h3 className="text-base font-bold text-[#343A35] mt-1">
              Token #{servingToken} currently with Dr. Vikramaditya Sharma
            </h3>
            <p className="text-xs text-[#858A83]">Consultation room 101 • Internal Medicine</p>
          </div>
        </div>

        <Button
          variant="champagne"
          size="sm"
          icon={Volume2}
          onClick={() => handleAnnounceToken('03')}
        >
          Call Next: Token #03
        </Button>
      </div>

      {/* Queue List */}
      <div className="space-y-3">
        {queue.map((item) => (
          <div
            key={item.tokenNumber}
            className="card-clean p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono font-bold shrink-0 ${
                  item.tokenNumber === servingToken
                    ? 'bg-[#D6B77A] text-[#343A35]'
                    : 'bg-[#E5EAE1] text-[#78927C]'
                }`}
              >
                <span className="text-[9px] uppercase tracking-tighter opacity-80">Token</span>
                <span className="text-base leading-none">#{item.tokenNumber}</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-[#343A35]">{item.patientName}</h4>
                  <span className="text-xs text-[#858A83]">({item.patientId})</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-[#858A83] mt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {item.appointmentTime}
                  </span>
                  <span>•</span>
                  <span>Waited: {item.waitingDuration}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  item.tokenNumber === servingToken
                    ? 'bg-[#fbf4e8] text-[#9a7332] border border-[#D5A75D]/30'
                    : 'bg-[#E5EAE1] text-[#78927C]'
                }`}
              >
                {item.status}
              </span>
              <Button
                variant="outline"
                size="sm"
                icon={Volume2}
                onClick={() => handleAnnounceToken(item.tokenNumber)}
              >
                Announce
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReceptionistWaitingPatients;
