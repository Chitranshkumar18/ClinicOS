import { format, parseISO, isValid } from 'date-fns';

export const formatDate = (dateString, formatStr = 'dd MMM yyyy') => {
  if (!dateString) return '—';
  try {
    const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
    return isValid(date) ? format(date, formatStr) : dateString;
  } catch {
    return dateString;
  }
};

export const formatTime = (timeString) => {
  if (!timeString) return '—';
  return timeString;
};

export const formatDateTime = (dateString) => {
  return formatDate(dateString, 'dd MMM yyyy, hh:mm a');
};
