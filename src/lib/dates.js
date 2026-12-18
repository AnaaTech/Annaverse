const pad = (n) => String(n).padStart(2, '0');

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const WEEKDAY_NAMES = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};
export const weekdayOf = (d) => WEEKDAYS[d.getDay()];

// Weeks run Monday to Sunday. The key is the Monday's date.
export const weekStart = (d = new Date()) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (x.getDay() + 6) % 7;
  return addDays(x, -offset);
};
export const weekKey = (d = new Date()) => dayKey(weekStart(d));

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

export const quarterOf = (d = new Date()) => Math.floor(d.getMonth() / 3) + 1;

export const fmtDay = (d) =>
  d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export const fmtShort = (d) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export const fmtMonth = (d) =>
  d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

export const uid = () => Math.random().toString(36).slice(2, 10);
