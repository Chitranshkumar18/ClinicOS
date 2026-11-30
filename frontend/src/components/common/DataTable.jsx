import React from 'react';
import { Inbox } from 'lucide-react';

const DataTable = ({
  columns = [],
  data = [],
  keyExtractor = (item, index) => item.id || index,
  loading = false,
  emptyMessage = 'No records found',
  onRowClick,
}) => {
  if (loading) {
    return (
      <div className="w-full bg-white rounded-xl border border-[#E8E7DF] p-12 text-center shadow-soft">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-[#78927C] border-t-transparent" />
        <p className="mt-3 text-sm text-[#858A83]">Loading data records...</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full bg-white rounded-xl border border-[#E8E7DF] p-12 text-center shadow-soft">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#E5EAE1] flex items-center justify-center text-[#78927C] mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <p className="text-sm font-medium text-[#343A35]">{emptyMessage}</p>
        <p className="text-xs text-[#858A83] mt-1">Try adjusting your filters or search query.</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl border border-[#E8E7DF] shadow-soft overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-[#343A35]">
          <thead className="bg-[#F7F6F0] text-xs font-semibold text-[#858A83] uppercase tracking-wider border-b border-[#E8E7DF]">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`px-4 py-3.5 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'} ${col.className || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E7DF]">
            {data.map((item, rowIndex) => (
              <tr
                key={keyExtractor(item, rowIndex)}
                onClick={() => onRowClick?.(item)}
                className={`transition-colors hover:bg-[#F7F6F0]/60 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                {columns.map((col, colIndex) => (
                  <td
                    key={col.key || colIndex}
                    className={`px-4 py-3.5 whitespace-nowrap ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    } ${col.cellClassName || ''}`}
                  >
                    {col.render ? col.render(item, rowIndex) : item[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
