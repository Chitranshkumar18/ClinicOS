import React from 'react';
import { ChevronDown } from 'lucide-react';

const Dropdown = React.forwardRef(
  (
    {
      label,
      options = [],
      value,
      onChange,
      placeholder = 'Select an option',
      error,
      helperText,
      className = '',
      id,
      name,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const dropdownId = id || name || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={dropdownId}
            className="block text-xs font-semibold uppercase tracking-wider text-[#343A35] mb-1.5"
          >
            {label} {required && <span className="text-[#C87570]">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={dropdownId}
            name={name}
            value={value}
            onChange={onChange}
            disabled={disabled}
            className={`w-full appearance-none rounded-lg bg-white border text-sm text-[#343A35] transition-colors py-2.5 pl-3.5 pr-10
              ${
                error
                  ? 'border-[#C87570] focus:border-[#C87570] focus:ring-1 focus:ring-[#C87570]'
                  : 'border-[#E8E7DF] focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]'
              }
              ${disabled ? 'bg-[#F7F6F0] cursor-not-allowed text-[#858A83]' : ''}
              focus:outline-none ${className}`}
            {...props}
          >
            {placeholder && (
              <option value="" disabled className="text-[#858A83]">
                {placeholder}
              </option>
            )}
            {options.map((opt) => {
              const optVal = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              return (
                <option key={optVal} value={optVal}>
                  {optLabel}
                </option>
              );
            })}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-[#858A83]">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error && <p className="mt-1 text-xs text-[#C87570]">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-[#858A83]">{helperText}</p>}
      </div>
    );
  }
);

Dropdown.displayName = 'Dropdown';

export default Dropdown;
