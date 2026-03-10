import { CURRENCY } from './constants';

/**
 * Format a number as currency string.
 * @param {number} amount
 * @returns {string} e.g. "₹1,234.56"
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return `${CURRENCY.symbol}0`;
  return `${CURRENCY.symbol}${Number(amount).toLocaleString(CURRENCY.locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Format a date string for display.
 * @param {string} dateStr - ISO date string
 * @returns {string} e.g. "09 Mar 2026"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format date for month grouping.
 * @param {string} dateStr
 * @returns {string} e.g. "March 2026"
 */
export const formatMonthYear = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Get today's date as ISO string (YYYY-MM-DD).
 * @returns {string}
 */
export const getTodayISO = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Get start/end of current month as ISO strings.
 * @returns {{ start: string, end: string }}
 */
export const getCurrentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
};

/**
 * Get the last N months as an array of { label, start, end }.
 * @param {number} n
 * @returns {Array<{ label: string, start: string, end: string }>}
 */
export const getLastNMonths = (n = 6) => {
  const months = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    months.push({
      label: date.toLocaleDateString('en-IN', { month: 'short' }),
      start: date.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    });
  }
  return months;
};

/**
 * Get a short relative time description.
 * @param {string} dateStr
 * @returns {string} e.g. "Today", "Yesterday", "3 days ago"
 */
export const getRelativeTime = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return formatDate(dateStr);
};
