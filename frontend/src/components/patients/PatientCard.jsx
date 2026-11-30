import React from 'react';
import Button from '../common/Button';
import { User, Phone, MapPin, AlertTriangle, Activity } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const PatientCard = ({ patient, onViewHistory, onBookAppointment }) => {
  return (
    <div className="card-clean-hover p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#E5EAE1] text-[#78927C] flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
              {patient.name.charAt(0)}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#343A35] leading-tight">{patient.name}</h4>
              <p className="text-xs text-[#858A83] font-mono mt-0.5">{patient.id}</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F7F6F0] text-[#78927C] border border-[#E8E7DF]">
            {patient.bloodGroup || 'Blood: —'}
          </span>
        </div>

        <div className="mt-4 pt-3 border-t border-[#E8E7DF] space-y-1.5 text-xs text-[#343A35]">
          <div className="flex items-center justify-between text-[#858A83]">
            <span>Age / Gender:</span>
            <span className="font-medium text-[#343A35]">
              {patient.age} yrs • {patient.gender}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#858A83]">
            <span>Phone:</span>
            <span className="font-medium text-[#343A35]">{patient.phone}</span>
          </div>
          <div className="flex items-center justify-between text-[#858A83]">
            <span>Last Visit:</span>
            <span className="font-medium text-[#343A35]">{formatDate(patient.lastVisit)}</span>
          </div>

          {patient.allergies && patient.allergies.length > 0 && patient.allergies[0] !== 'None known' && (
            <div className="pt-2 flex items-start gap-1.5 text-[11px] text-[#C87570] bg-[#faeeee] p-2 rounded-lg mt-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Allergies: {patient.allergies.join(', ')}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-[#E8E7DF] flex items-center gap-2">
        {onViewHistory && (
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onViewHistory(patient)}
          >
            Clinical History
          </Button>
        )}
        {onBookAppointment && (
          <Button
            variant="secondary"
            size="sm"
            className="flex-1"
            onClick={() => onBookAppointment(patient)}
          >
            Book Slot
          </Button>
        )}
      </div>
    </div>
  );
};

export default PatientCard;
