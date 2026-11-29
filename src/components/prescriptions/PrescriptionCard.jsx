import React from 'react';
import Button from '../common/Button';
import { FileText, Printer, Share2, Eye, Calendar, User } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const PrescriptionCard = ({ prescription, onView, onPrint, onShare }) => {
  return (
    <div className="card-clean-hover p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#343A35] font-mono">
                {prescription.prescriptionNumber}
              </h4>
              <p className="text-xs text-[#858A83] flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" />
                {formatDate(prescription.date)}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#F7F6F0] text-[#78927C] border border-[#E8E7DF]">
            A4 VERIFIED
          </span>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E8E7DF] space-y-2 text-xs">
          <div>
            <span className="text-[#858A83] block">Patient:</span>
            <span className="font-semibold text-[#343A35]">
              {prescription.patientName} ({prescription.patientId})
            </span>
          </div>
          <div>
            <span className="text-[#858A83] block">Diagnosis:</span>
            <span className="font-medium text-[#343A35] line-clamp-2">
              {prescription.diagnosis}
            </span>
          </div>
          <div>
            <span className="text-[#858A83] block">Medicines Prescribed:</span>
            <span className="font-medium text-[#78927C]">
              {prescription.medicines?.length || 0} formulation(s)
            </span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-[#E8E7DF] flex items-center gap-2">
        {onView && (
          <Button variant="outline" size="sm" icon={Eye} className="flex-1" onClick={() => onView(prescription)}>
            View A4
          </Button>
        )}
        {onPrint && (
          <Button variant="secondary" size="sm" icon={Printer} onClick={() => onPrint(prescription)}>
            Print
          </Button>
        )}
        {onShare && (
          <Button variant="ghost" size="sm" icon={Share2} onClick={() => onShare(prescription)}>
            Share
          </Button>
        )}
      </div>
    </div>
  );
};

export default PrescriptionCard;
