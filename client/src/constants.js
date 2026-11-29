export const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Fun', 'Other'];
export const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Net banking'];

export const CATEGORY_COLORS = {
  Food: '#0F766E',
  Transport: '#2563EB',
  Shopping: '#D97706',
  Bills: '#7C3AED',
  Fun: '#DB2777',
  Other: '#64748B',
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatINR = (value) => currency.format(value || 0);

// Dates are stored as UTC midnight, so format them in UTC to avoid off-by-one days.
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const toDateInput = (iso) => new Date(iso).toISOString().slice(0, 10);

export function todayInput() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function currentMonth() {
  return todayInput().slice(0, 7);
}

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function monthShort(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-IN', {
    month: 'short',
    timeZone: 'UTC',
  });
}
