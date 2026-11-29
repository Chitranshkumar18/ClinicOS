import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import { notificationService } from '../../services/notificationService';
import {
  Bell,
  CheckCheck,
  Calendar,
  FileText,
  FlaskConical,
  Ticket,
} from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    toast.success('All notifications marked as read');
    fetchNotifs();
  };

  const getIcon = (type) => {
    switch (type) {
      case 'appointment':
        return Calendar;
      case 'prescription':
        return FileText;
      case 'lab':
        return FlaskConical;
      default:
        return Ticket;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinical Alerts & Notifications"
        description="Appointment reminders, real-time queue turn updates and document arrivals."
        actions={
          <Button variant="outline" size="sm" icon={CheckCheck} onClick={handleMarkAll}>
            Mark All Read
          </Button>
        }
      />

      <div className="space-y-3 max-w-2xl">
        {notifications.map((item) => {
          const Icon = getIcon(item.type);
          return (
            <div
              key={item.id}
              className={`card-clean p-4 transition-all flex items-start gap-4 ${
                !item.read ? 'border-l-4 border-l-[#78927C] bg-white' : 'bg-white/70 opacity-80'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#E5EAE1] text-[#78927C] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#343A35]">{item.title}</h4>
                  <span className="text-[10px] text-[#858A83]">{item.date}</span>
                </div>
                <p className="text-xs text-[#858A83] mt-1 leading-relaxed">{item.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Notifications;
