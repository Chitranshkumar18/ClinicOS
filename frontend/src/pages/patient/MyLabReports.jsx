import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import LabReportCard from '../../components/lab-reports/LabReportCard';
import { labReportService } from '../../services/labReportService';

const MyLabReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const data = await labReportService.getPatientReports();
        setReports(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Diagnostic Lab Investigations"
        description="Pathology and diagnostic reports uploaded by your clinic."
      />

      {!loading && reports.length === 0 ? (
        <div className="card-clean p-8 bg-white text-center text-xs text-[#858A83]">
          No diagnostic lab reports available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <LabReportCard
              key={report._id || report.id}
              report={report}
              onView={(r) => toast.success(`Opening diagnostic report: ${r.reportName || r.reportTitle}`)}
              onDownload={(r) => toast.success(`Downloading ${r.reportName || r.reportTitle}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLabReports;
