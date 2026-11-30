import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = React.forwardRef(
  (
    {
      label,
      type = 'text',
      placeholder,
      error,
      helperText,
      icon: Icon,
      className = '',
      id,
      name,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;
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
        <div className="relative rounded-lg shadow-sm">
          {Icon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#858A83]">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={inputType}
            disabled={disabled}
            placeholder={placeholder}
            className={`w-full rounded-lg bg-white border text-sm text-[#343A35] placeholder-[#858A83] transition-colors py-2.5 
              ${Icon ? 'pl-9' : 'pl-3.5'} 
              ${isPassword ? 'pr-10' : 'pr-3.5'}
              ${
                error
                  ? 'border-[#C87570] focus:border-[#C87570] focus:ring-1 focus:ring-[#C87570]'
                  : 'border-[#E8E7DF] focus:border-[#78927C] focus:ring-1 focus:ring-[#78927C]'
              }
              ${disabled ? 'bg-[#F7F6F0] cursor-not-allowed text-[#858A83]' : ''}
              focus:outline-none ${className}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#858A83] hover:text-[#343A35] focus:outline-none"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-[#C87570]">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-[#858A83]">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
