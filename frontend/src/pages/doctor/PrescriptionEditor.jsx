import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import PrescriptionCard from '../../components/prescriptions/PrescriptionCard';
import Button from '../../components/common/Button';
import { prescriptionService } from '../../services/prescriptionService';
import { Plus, FileText, Printer } from 'lucide-react';

const PrescriptionEditor = () => {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        setLoading(true);
        const data = await prescriptionService.getAllPrescriptions();
        setPrescriptions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, []);

  const filtered = prescriptions.filter((rx) => {
    return (
      rx.patientName.toLowerCase().includes(search.toLowerCase()) ||
      rx.prescriptionNumber.toLowerCase().includes(search.toLowerCase()) ||
      rx.diagnosis.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions & Medical Records"
        description="Author, review, and print standardized A4 clinical prescriptions."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/doctor/consultation')}
          >
            Create New Prescription
          </Button>
        }
      />

      <div className="card-clean p-4 bg-white flex items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by patient name, prescription # (e.g. RX/2026/0982) or diagnosis..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((rx) => (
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

export default PrescriptionEditor;
