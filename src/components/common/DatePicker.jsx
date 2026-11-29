import React from 'react';
import { Calendar } from 'lucide-react';

const DatePicker = ({
  label,
  value,
  onChange,
  min,
  max,
  error,
  helperText,
  required = false,
  className = '',
  id,
  name,
  disabled = false,
}) => {
  const inputId = id || name || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5"
        >
          {label} {required && <span className="text-[#C87570]">*</span>}
        </label>
      )}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#858A83]">
          <Calendar className="w-4 h-4" />
        </div>
        <input
          id={inputId}
          name={name}
          type="date"
          value={value}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-lg bg-white border text-sm text-[#343A35] transition-colors py-2.5 pl-10 pr-3.5
            ${
              error
                ? 'border-[#C87570] focus:border-[#C87570] focus:ring-1 focus:ring-[#C87570]'
                : 'border-[#E8E7DF] focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]'
            }
            ${disabled ? 'bg-[#F7F6F0] cursor-not-allowed text-[#858A83]' : ''}
            focus:outline-none ${className}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-[#C87570]">{error}</p>}
      {helperText && !error && <p className="mt-1 text-xs text-[#858A83]">{helperText}</p>}
    </div>
  );
};

export default DatePicker;
