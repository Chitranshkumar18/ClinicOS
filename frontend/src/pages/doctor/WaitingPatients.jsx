import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import QueueCard from '../../components/appointments/QueueCard';
import Button from '../../components/common/Button';
import { appointmentService } from '../../services/appointmentService';
import { Clock, Play, RotateCw } from 'lucide-react';
import toast from 'react-hot-toast';

const WaitingPatients = () => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="OPD Waiting Room & Live Queue"
        description="Patients currently in the clinic waiting lounge categorized by sequential token number."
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
            Refresh Queue
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {queue.map((item) => (
          <QueueCard
            key={item.tokenNumber}
            item={item}
            isServing={item.status === 'In Consultation'}
            onBeginConsultation={(q) => {
              navigate(`/doctor/consultation?patientId=${q.patientId}`);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default WaitingPatients;
