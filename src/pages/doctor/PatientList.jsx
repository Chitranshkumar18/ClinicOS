import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import PatientCard from '../../components/patients/PatientCard';
import Button from '../../components/common/Button';
import { patientService } from '../../services/patientService';
import { Users, UserPlus, QrCode } from 'lucide-react';

const PatientList = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true);
        const data = await patientService.getAllPatients();
        setPatients(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, []);

  const filteredPatients = patients.filter((p) => {
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patient Master Registry"
        description="Comprehensive directory of registered patients, vital baselines and previous visits."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={QrCode}
              onClick={() => navigate('/doctor/qr-scanner')}
            >
              Scan Health QR
            </Button>
          </div>
        }
      />

      <div className="card-clean p-4 bg-white flex items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search patient by name, ID (e.g. PAT-4081) or mobile..."
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient) => (
          <PatientCard
            key={patient.id}
            patient={patient}
            onViewHistory={(p) => navigate(`/doctor/patients/history?patientId=${p.id}`)}
            onBookAppointment={(p) => navigate(`/doctor/consultation?patientId=${p.id}`)}
          />
        ))}
      </div>
    </div>
  );
};

export default PatientList;
