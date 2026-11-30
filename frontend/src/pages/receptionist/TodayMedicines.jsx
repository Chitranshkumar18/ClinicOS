import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import { prescriptionService } from '../../services/prescriptionService';
import { Pill, User, Stethoscope } from 'lucide-react';

const TodayMedicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        const data = await prescriptionService.getTodayUpdatedMedicines();
        setMedicines(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedicines();
  }, []);

  const filtered = medicines.filter(
    (m) =>
      m.patientName.toLowerCase().includes(search.toLowerCase()) ||
      m.medicineName.toLowerCase().includes(search.toLowerCase()) ||
      m.patientId.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    {
      header: 'Patient Info',
      key: 'patientName',
      render: (item) => (
        <div>
          <p className="font-semibold text-sm text-[#343A35]">{item.patientName}</p>
          <p className="text-xs text-[#858A83] font-mono">{item.patientId}</p>
        </div>
      ),
    },
    {
      header: 'Prescribed Medicine',
      key: 'medicineName',
      render: (item) => (
        <div>
          <p className="font-bold text-sm text-[#78927C]">{item.medicineName}</p>
          <p className="text-xs text-[#858A83]">{item.composition}</p>
        </div>
      ),
    },
    {
      header: 'Dosage & Frequency',
      key: 'dosage',
      render: (item) => (
        <div>
          <span className="font-medium text-xs text-[#343A35]">{item.dosage}</span>
          <span className="text-xs text-[#858A83] block">{item.frequency}</span>
        </div>
      ),
    },
    {
      header: 'Duration',
      key: 'duration',
      render: (item) => (
        <span className="px-2 py-0.5 rounded bg-[#F7F6F0] font-mono text-xs text-[#343A35] border border-[#E8E7DF]">
          {item.duration}
        </span>
      ),
    },
    {
      header: 'Prescribing Doctor',
      key: 'doctorName',
      render: (item) => (
        <div>
          <p className="text-xs font-medium text-[#343A35]">{item.doctorName}</p>
          <p className="text-[10px] text-[#858A83]">OPD Session Today</p>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Today's Prescribed Medicines (Pharmacy Desk)"
        description="Live dispense feed of drugs and formulations prescribed during today's OPD consultations."
      />

      <div className="card-clean p-4 bg-white">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Filter by drug brand name, generic or patient..."
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        emptyMessage="No medicines prescribed yet today."
      />
    </div>
  );
};

export default TodayMedicines;
