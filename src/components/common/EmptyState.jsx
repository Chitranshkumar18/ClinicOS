import React from 'react';
import Button from './Button';

const EmptyState = ({
  icon: Icon,
  title = 'No records found',
  description = 'There are no items to display right now.',
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`card-clean p-8 sm:p-12 text-center flex flex-col items-center justify-center ${className}`}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center mb-4 shadow-xs">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h3 className="text-base sm:text-lg font-semibold text-[#343A35]">{title}</h3>
      <p className="text-xs sm:text-sm text-[#858A83] max-w-sm mt-1.5">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;
