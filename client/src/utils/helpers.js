import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

export const formatDate = (date, fmt = 'MMM d, yyyy') => {
  if (!date) return '—';
  return format(new Date(date), fmt);
};

export const formatRelative = (date) => {
  if (!date) return '—';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const isOverdue = (date) => {
  if (!date) return false;
  return isPast(new Date(date)) && !isToday(new Date(date));
};

export const getDueDateLabel = (date) => {
  if (!date) return null;
  const d = new Date(date);
  if (isToday(d)) return { label: 'Due today', color: 'text-amber-600 bg-amber-50' };
  if (isTomorrow(d)) return { label: 'Due tomorrow', color: 'text-orange-600 bg-orange-50' };
  if (isPast(d)) return { label: 'Overdue', color: 'text-red-600 bg-red-50' };
  return { label: `Due ${format(d, 'MMM d')}`, color: 'text-slate-600 bg-slate-50' };
};

export const getPriorityConfig = (priority) => {
  const configs = {
    high: { label: 'High', color: 'badge-red', dot: 'bg-red-500' },
    medium: { label: 'Medium', color: 'badge-yellow', dot: 'bg-amber-500' },
    low: { label: 'Low', color: 'badge-green', dot: 'bg-emerald-500' },
  };
  return configs[priority] || configs.medium;
};

export const getStatusConfig = (status) => {
  const configs = {
    'pending': { label: 'Pending', color: 'badge-yellow', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    'in-progress': { label: 'In Progress', color: 'badge-blue', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    'completed': { label: 'Completed', color: 'badge-green', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    'planning': { label: 'Planning', color: 'badge-purple', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    'active': { label: 'Active', color: 'badge-blue', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    'on-hold': { label: 'On Hold', color: 'badge-orange', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  };
  return configs[status] || { label: status, color: 'badge-gray', bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' };
};

export const getAvatarColor = (name) => {
  const colors = [
    'bg-purple-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500',
    'bg-rose-500', 'bg-indigo-500', 'bg-teal-500', 'bg-orange-500',
  ];
  let hash = 0;
  for (let i = 0; i < name?.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
};

export const truncate = (str, len = 60) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};
