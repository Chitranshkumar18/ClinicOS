import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  onClick,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed select-none';

  const variants = {
    primary:
      'bg-[#78927C] text-white hover:bg-[#5e7561] focus:ring-[#78927C] shadow-sm',
    secondary:
      'bg-[#E5EAE1] text-[#343A35] hover:bg-[#d6ded1] focus:ring-[#78927C]',
    outline:
      'border border-[#E8E7DF] bg-white text-[#343A35] hover:bg-[#F7F6F0] hover:border-[#78927C]/50 focus:ring-[#78927C]',
    ghost:
      'text-[#858A83] hover:text-[#343A35] hover:bg-[#E5EAE1]/50 focus:ring-[#78927C]',
    champagne:
      'bg-[#D6B77A] text-[#343A35] font-semibold hover:bg-[#c4a05a] focus:ring-[#D6B77A] shadow-sm',
    danger:
      'bg-[#C87570] text-white hover:bg-[#b5625d] focus:ring-[#C87570] shadow-sm',
    charcoal:
      'bg-[#343A35] text-white hover:bg-[#242925] focus:ring-[#343A35] shadow-sm',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </button>
  );
};

export default Button;
