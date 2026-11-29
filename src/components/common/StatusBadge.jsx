import React from 'react';

const StatusBadge = ({ status, variant, size = 'sm', className = '' }) => {
  const getVariant = (s) => {
    if (variant) return variant;
    const lower = (s || '').toLowerCase();
    if (['completed', 'paid', 'verified & normal', 'active', 'confirmed', 'success'].includes(lower)) {
      return 'success';
    }
    if (['waiting', 'pending', 'serving', 'in consultation', 'warning', 'mild anemia indicated'].includes(lower)) {
      return 'warning';
    }
    if (['cancelled', 'failed', 'refunded', 'error', 'expired'].includes(lower)) {
      return 'error';
    }
    if (['scheduled', 'uploaded & awaiting review'].includes(lower)) {
      return 'neutral';
    }
    return 'default';
  };

  const currentVariant = getVariant(status);

  const variantStyles = {
    success: 'bg-[#6E9878]/15 text-[#52775b] border border-[#6E9878]/30',
    warning: 'bg-[#D5A75D]/15 text-[#9a7332] border border-[#D5A75D]/30',
    error: 'bg-[#C87570]/15 text-[#9e4c47] border border-[#C87570]/30',
    neutral: 'bg-[#E5EAE1] text-[#4b534d] border border-[#d2dbcd]',
    champagne: 'bg-[#D6B77A]/20 text-[#856b32] border border-[#D6B77A]/40',
    default: 'bg-[#F7F6F0] text-[#343A35] border border-[#E8E7DF]',
  };

  const sizeStyles = {
    xs: 'text-[10px] px-2 py-0.5 font-medium rounded-full',
    sm: 'text-xs px-2.5 py-1 font-medium rounded-full',
    md: 'text-sm px-3 py-1.5 font-medium rounded-full',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
        variantStyles[currentVariant] || variantStyles.default
      } ${sizeStyles[size] || sizeStyles.sm} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          currentVariant === 'success'
            ? 'bg-[#6E9878]'
            : currentVariant === 'warning'
            ? 'bg-[#D5A75D]'
            : currentVariant === 'error'
            ? 'bg-[#C87570]'
            : currentVariant === 'champagne'
            ? 'bg-[#D6B77A]'
            : 'bg-[#78927C]'
        }`}
      />
      {status}
    </span>
  );
};

export default StatusBadge;
