import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import LabReportCard from '../../components/lab-reports/LabReportCard';
import Button from '../../components/common/Button';
import { labReportService } from '../../services/labReportService';
import { Plus, FlaskConical } from 'lucide-react';
import toast from 'react-hot-toast';

const ReceptionistLabReports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const data = await labReportService.getAllReports();
        setReports(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const filtered = reports.filter(
    (r) =>
      r.reportTitle.toLowerCase().includes(search.toLowerCase()) ||
      r.patientName.toLowerCase().includes(search.toLowerCase()) ||
      r.patientId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Diagnostic & Pathology Reports"
        description="Attach and distribute verified diagnostic laboratory investigations to patient records."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => navigate('/receptionist/upload-lab-report')}
          >
            Attach New Report
          </Button>
        }
      />

      <div className="card-clean p-4 bg-white">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by test name (e.g. CBC, HbA1c), patient or ID..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((report) => (
          <LabReportCard
            key={report._id || report.id}
            report={report}
            onView={(r) => toast.success(`Opening diagnostic report: ${r.reportName || r.reportTitle}`)}
            onDownload={(r) => toast.success(`Downloading ${r.reportName || r.reportTitle}`)}
          />
        ))}
      </div>
    </div>
  );
};

export default ReceptionistLabReports;
