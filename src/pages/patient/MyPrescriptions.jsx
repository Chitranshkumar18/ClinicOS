import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import PrescriptionCard from '../../components/prescriptions/PrescriptionCard';
import { prescriptionService } from '../../services/prescriptionService';

const MyPrescriptions = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRx = async () => {
      try {
        setLoading(true);
        const data = await prescriptionService.getPatientPrescriptions('PAT-4081');
        setPrescriptions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRx();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Digital Prescriptions"
        description="Access verified clinical prescriptions, drug dosages, and print physical A4 copies anytime."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {prescriptions.map((rx) => (
          <PrescriptionCard
            key={rx.id}
            prescription={rx}
            onView={(r) => navigate(`/doctor/prescriptions/a4?rxId=${r.id}`)}
            onPrint={(r) => navigate(`/doctor/prescriptions/a4?rxId=${r.id}&autoPrint=true`)}
            onShare={(r) => navigate(`/doctor/prescriptions/a4?rxId=${r.id}`)}
          />
        ))}
      </div>
    </div>
  );
};

export default MyPrescriptions;
