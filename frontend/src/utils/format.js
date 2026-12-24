const DAY = 1000 * 60 * 60 * 24;

export const rupees = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export const formatDate = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  value ? new Date(value).toLocaleDateString('en-IN', options) : '';

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Notification texts can carry a raw JavaScript or ISO date from the server; show it the way every other date looks. */
const RAW_DATE = /(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat) [A-Z][a-z]{2} \d{1,2} \d{4} \d{2}:\d{2}:\d{2} GMT[+-]\d{4}(?: \([^)]*\))?|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/g;
export const readableDates = (text) => String(text || '').replace(RAW_DATE, (raw) => formatDate(raw.replace(/ \(.*\)$/, '')));

/** Events store time as "HH:mm"; anything else is shown as entered. */
export const formatTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value || '');
  if (!match) return value;
  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'am' : 'pm'}`;
};

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

/** Whole calendar days from today; negative once the date has passed. */
export const daysUntil = (value) => Math.round((startOfDay(value) - startOfDay(new Date())) / DAY);

export const relativeDay = (value) => {
  const days = daysUntil(value);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return days > 0 ? `In ${days} days` : formatDate(value);
};

export const isAdmin = (user) => user?.role === 'admin' || user?.role === 'superadmin';
export const isStaff = (user) => isAdmin(user) || user?.role === 'worker';

export const ROLE_LABELS = { villager: 'Villager', worker: 'Worker', admin: 'Admin', superadmin: 'Super admin' };

export const downloadCsv = (filename, rows) => {
  const cell = (value) => {
    const text = String(value ?? '');
    // Prefix formula characters so spreadsheets treat user-entered text as text
    const safe = /^[=+\-@\t\r]/.test(text) && typeof value !== 'number' ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
