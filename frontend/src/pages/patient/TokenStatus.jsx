import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { useAuth } from '../../context/AuthContext';
import { RotateCw } from 'lucide-react';
import toast from 'react-hot-toast';

const TokenStatus = () => {
  const { currentUser } = useAuth();
  const [queueEntries, setQueueEntries] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadQueue = async (showToast = false) => {
    try {
      setIsRefreshing(true);
      const data = await appointmentService.getWaitingPatients('patient');
      setQueueEntries(data || []);
      if (showToast) toast.success('Live queue status synced!');
    } catch {
      setQueueEntries([]);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadQueue(false);
  }, []);

  const activeEntry = queueEntries[0];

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
            onClick={() => loadQueue(true)}
          >
            Sync Status
          </Button>
        }
      />

      {activeEntry ? (
        <div className="card-clean p-8 bg-white text-center border-2 border-[#78927C] shadow-soft max-w-xl mx-auto">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#78927C] bg-[#E5EAE1] px-3 py-1 rounded-full">
            Your OPD Queue Token
          </span>
          <div className="text-6xl sm:text-7xl font-black font-mono text-[#343A35] my-4">
            #{activeEntry.tokenNumber}
          </div>
          <h3 className="text-base font-bold text-[#343A35]">
            {currentUser?.name} {currentUser?.patientId ? `(${currentUser.patientId})` : ''}
          </h3>
          <p className="text-xs text-[#858A83] mt-1">
            {activeEntry.doctorId?.name || 'Doctor'} • {activeEntry.clinicId?.name || ''}
          </p>
          <p className="text-xs font-semibold text-[#78927C] mt-3">
            Status: {activeEntry.status}
          </p>
        </div>
      ) : (
        <div className="card-clean p-8 bg-white text-center text-xs text-[#858A83]">
          You have no active OPD queue tokens right now.
        </div>
      )}
    </div>
  );
};

export default TokenStatus;
