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
        const data = await labReportService.getPatientReports('PAT-4081');
        setReports(data);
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
        description="Pathology and diagnostic reports verified and uploaded by Aura Care diagnostic centers."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report) => (
          <LabReportCard
            key={report.id}
            report={report}
            onView={(r) => toast.success(`Viewing diagnostic PDF: ${r.reportTitle} (Preview)`)}
            onDownload={(r) => toast.success(`Downloading ${r.reportTitle} (Preview PDF)`)}
          />
        ))}
      </div>
    </div>
  );
};

export default MyLabReports;
