import React from 'react';
import { formatDate } from '../../utils/formatDate';

const MedicalRecordTimeline = ({ records = [] }) => {
  return (
    <div className="space-y-4">
      {records.map((rec, idx) => (
        <div key={idx} className="p-4 rounded-xl border border-[#E8E7DF] bg-white">
          <p className="text-xs font-mono font-bold text-[#78927C]">{formatDate(rec.date)}</p>
          <h4 className="text-sm font-bold text-[#343A35] mt-1">{rec.diagnosis}</h4>
          <p className="text-xs text-[#858A83] mt-0.5">{rec.doctorName}</p>
        </div>
      ))}
    </div>
  );
};

export default MedicalRecordTimeline;
