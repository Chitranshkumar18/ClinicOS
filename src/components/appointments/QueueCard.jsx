import React from 'react';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import { Clock, UserCheck, Stethoscope } from 'lucide-react';

const QueueCard = ({ item, onCallPatient, onBeginConsultation, isServing = false }) => {
  return (
    <div
      className={`card-clean p-4 transition-all duration-200 border ${
        isServing
          ? 'border-[#D6B77A] bg-[#fbf8f2] shadow-soft-md'
          : 'border-[#E8E7DF] hover:border-[#78927C]/40'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono font-bold shrink-0 ${
              isServing
                ? 'bg-[#D6B77A] text-[#343A35] shadow-xs'
                : 'bg-[#E5EAE1] text-[#78927C]'
            }`}
          >
            <span className="text-[10px] uppercase tracking-tighter opacity-80">Token</span>
            <span className="text-base leading-none">#{item.tokenNumber}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-[#343A35]">{item.patientName}</h4>
              <span className="text-xs text-[#858A83]">({item.patientId})</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#858A83] mt-1">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {item.appointmentTime}
              </span>
              <span>•</span>
              <span>Waited: {item.waitingDuration}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={item.status} />
          {onBeginConsultation && (
            <Button
              variant={isServing ? 'champagne' : 'outline'}
              size="sm"
              icon={Stethoscope}
              onClick={() => onBeginConsultation(item)}
            >
              {isServing ? 'Resume' : 'Call In'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QueueCard;
