export const pkr = (n) => 'Rs. ' + Math.round(n || 0).toLocaleString('en-PK');
export const pad = (n, l = 2) => String(n).padStart(l, '0');
export const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  // local date parts, not toISOString() (which is UTC and rolls back a day
  // for any timezone ahead of UTC between midnight and the UTC offset)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
export const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const daysUntil = (d) => Math.ceil((new Date(d) - new Date(isoDay(0))) / 86400000);
export const initials = (name = '') => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
export const area = (addr = '') => addr.split(',')[0];
export const uid = (p = 'id') => p + Math.random().toString(36).slice(2, 8);
export const validators = {
  phone: (v = '') => /^03\d{2}-?\d{7}$/.test(v.trim()),
  cnic: (v = '') => /^\d{5}-?\d{7}-?\d$/.test(v.trim()),
  email: (v = '') => /^\S+@\S+\.\S+$/.test(v.trim()),
};
export const lastMonths = (n = 6) => {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, label: d.toLocaleDateString('en-GB', { month: 'short' }) });
  }
  return out;
};

// Display names for roles. Change a label here and it updates everywhere. The internal keys stay the same.
export const ROLE_LABEL = { customer: 'Customer', worker: 'Crew Member', driver: 'Driver', admin: 'Admin' };
export const ROLE_PLURAL = { customer: 'Customers', worker: 'Crew Members', driver: 'Drivers', admin: 'Admins' };
