import React from 'react';

const PageHeader = ({ title, description, actions, badge }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-[#E8E7DF]">
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#343A35] tracking-tight">{title}</h2>
          {badge}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-[#858A83] mt-1 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
};

export default PageHeader;
