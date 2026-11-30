import api from './api';
import { mockNotifications } from '../data/mockData';

let notificationsData = [...mockNotifications];

export const notificationService = {
  getNotifications: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return notificationsData;
  },

  markAsRead: async (id) => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    notificationsData = notificationsData.map((n) => (n.id === id ? { ...n, read: true } : n));
    return { success: true };
  },

  markAllAsRead: async () => {
    await new Promise((resolve) => setTimeout(resolve, 150));
    notificationsData = notificationsData.map((n) => ({ ...n, read: true }));
    return { success: true };
  },
};
