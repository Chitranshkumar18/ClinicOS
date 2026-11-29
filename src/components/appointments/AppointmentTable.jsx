import React from 'react';
import DataTable from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatDate';
import { Stethoscope, Clock, User } from 'lucide-react';

const AppointmentTable = ({
  appointments = [],
  loading = false,
  onConsult,
  onViewDetails,
  onReschedule,
  showDoctor = true,
  role = 'doctor',
}) => {
  const columns = [
    {
      header: 'Token',
      key: 'tokenNumber',
      className: 'w-16 font-mono font-bold text-[#78927C]',
      render: (apt) => (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#E5EAE1] text-[#343A35] font-mono font-bold text-xs">
          #{apt.tokenNumber || '—'}
        </span>
      ),
    },
    {
      header: 'Patient Info',
      key: 'patientName',
      render: (apt) => (
        <div>
          <p className="font-semibold text-sm text-[#343A35]">{apt.patientName}</p>
          <p className="text-xs text-[#858A83]">
            {apt.patientId} • {apt.patientAge} yrs • {apt.patientGender}
          </p>
        </div>
      ),
    },
    {
      header: 'Date & Time',
      key: 'time',
      render: (apt) => (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#343A35]">
            <Clock className="w-3.5 h-3.5 text-[#858A83]" />
            <span>{apt.time}</span>
          </div>
          <p className="text-[11px] text-[#858A83]">{formatDate(apt.date)}</p>
        </div>
      ),
    },
    ...(showDoctor
      ? [
          {
            header: 'Consultant',
            key: 'doctorName',
            render: (apt) => (
              <div>
                <p className="text-xs font-medium text-[#343A35]">{apt.doctorName}</p>
                <p className="text-[11px] text-[#858A83]">{apt.department}</p>
              </div>
            ),
          },
        ]
      : []),
    {
      header: 'Reason',
      key: 'reason',
      className: 'max-w-xs',
      render: (apt) => (
        <p className="text-xs text-[#858A83] truncate max-w-xs" title={apt.reason}>
          {apt.reason || 'General Follow-up'}
        </p>
      ),
    },
    {
      header: 'Status',
      key: 'status',
      align: 'center',
      render: (apt) => <StatusBadge status={apt.status} />,
    },
    {
      header: 'Action',
      key: 'actions',
      align: 'right',
      render: (apt) => (
        <div className="flex items-center justify-end gap-1.5">
          {role === 'doctor' && (
            <Button
              variant={apt.status === 'In Consultation' ? 'champagne' : 'primary'}
              size="sm"
              icon={Stethoscope}
              onClick={(e) => {
                e.stopPropagation();
                onConsult?.(apt);
              }}
            >
              {apt.status === 'In Consultation' ? 'Resume' : 'Consult'}
            </Button>
          )}
          {onViewDetails && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onViewDetails?.(apt);
              }}
            >
              Details
            </Button>
          )}
          {onReschedule && apt.status === 'Scheduled' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onReschedule?.(apt);
              }}
            >
              Reschedule
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={appointments}
      loading={loading}
      emptyMessage="No appointments scheduled for this selection."
    />
  );
};

export default AppointmentTable;
