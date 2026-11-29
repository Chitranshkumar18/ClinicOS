import React from 'react';
import { Bell } from 'lucide-react';

const NotificationItem = ({ notification, onMarkRead }) => {
  return (
    <div
      onClick={onMarkRead}
      className={`p-3.5 rounded-xl border border-[#E8E7DF] flex items-start gap-3 transition-colors ${
        notification.read ? 'bg-white opacity-75' : 'bg-[#E5EAE1]/30 border-[#78927C]/30'
      }`}
    >
      <div className="w-8 h-8 rounded-lg bg-[#E5EAE1] text-[#78927C] flex items-center justify-center shrink-0">
        <Bell className="w-4 h-4" />
      </div>
      <div>
        <h4 className="text-xs font-bold text-[#343A35]">{notification.title}</h4>
        <p className="text-[11px] text-[#858A83] mt-0.5">{notification.message}</p>
        <span className="text-[10px] text-[#858A83] mt-1 block">{notification.date}</span>
      </div>
    </div>
  );
};

export default NotificationItem;
