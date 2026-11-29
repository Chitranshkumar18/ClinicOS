import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const DashboardStatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendLabel = 'vs last week',
  accentColor = '#78927C',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`card-clean p-5 relative overflow-hidden transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-soft-md' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[#858A83] uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#343A35] mt-1.5 tracking-tight">
            {value}
          </h3>
          {subtitle && <p className="text-xs text-[#858A83] mt-1">{subtitle}</p>}
        </div>

        {Icon && (
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
          >
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-[#E8E7DF] flex items-center gap-1.5 text-xs">
          {trend.direction === 'up' ? (
            <span className="flex items-center text-[#6E9878] font-semibold">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              {trend.value}
            </span>
          ) : (
            <span className="flex items-center text-[#C87570] font-semibold">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              {trend.value}
            </span>
          )}
          <span className="text-[#858A83]">{trendLabel}</span>
        </div>
      )}
    </div>
  );
};

export default DashboardStatCard;
