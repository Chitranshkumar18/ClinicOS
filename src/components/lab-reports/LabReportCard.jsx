import React from 'react';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import { FlaskConical, Download, Eye, Calendar, FileCheck } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const LabReportCard = ({ report, onView, onDownload }) => {
  return (
    <div className="card-clean-hover p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#343A35] line-clamp-1">{report.reportTitle}</h4>
              <p className="text-xs text-[#858A83] flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" />
                {formatDate(report.date)} • {report.category}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E8E7DF] space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#858A83]">Patient:</span>
            <span className="font-semibold text-[#343A35]">{report.patientName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#858A83]">Diagnostic Lab:</span>
            <span className="font-medium text-[#343A35]">{report.labName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#858A83]">Status:</span>
            <StatusBadge status={report.status} />
          </div>
          {report.findingsSummary && (
            <div className="p-2.5 rounded-lg bg-[#F7F6F0] text-[#343A35] mt-2">
              <span className="text-[10px] uppercase font-bold text-[#858A83] block mb-0.5">Summary</span>
              <p className="text-[11px] leading-relaxed line-clamp-2">{report.findingsSummary}</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-[#E8E7DF] flex items-center gap-2">
        {onView && (
          <Button variant="outline" size="sm" icon={Eye} className="flex-1" onClick={() => onView(report)}>
            Preview
          </Button>
        )}
        {onDownload && (
          <Button variant="secondary" size="sm" icon={Download} onClick={() => onDownload(report)}>
            PDF ({report.fileSize || '1MB'})
          </Button>
        )}
      </div>
    </div>
  );
};

export default LabReportCard;
