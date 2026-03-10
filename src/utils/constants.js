/**
 * Default categories for expenses and income.
 * Each has a name, icon (Ionicons name), hex color, and type.
 */
export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Food & Dining', icon: 'fast-food', color: '#F97316' },
  { name: 'Transport', icon: 'car', color: '#3B82F6' },
  { name: 'Shopping', icon: 'cart', color: '#EC4899' },
  { name: 'Entertainment', icon: 'game-controller', color: '#8B5CF6' },
  { name: 'Bills & Utilities', icon: 'flash', color: '#EAB308' },
  { name: 'Health', icon: 'medkit', color: '#EF4444' },
  { name: 'Education', icon: 'school', color: '#06B6D4' },
  { name: 'Travel', icon: 'airplane', color: '#14B8A6' },
  { name: 'Groceries', icon: 'basket', color: '#84CC16' },
  { name: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase', color: '#10B981' },
  { name: 'Freelance', icon: 'laptop', color: '#6366F1' },
  { name: 'Investment', icon: 'trending-up', color: '#F59E0B' },
  { name: 'Gift', icon: 'gift', color: '#EC4899' },
  { name: 'Refund', icon: 'return-down-back', color: '#8B5CF6' },
  { name: 'Other', icon: 'ellipsis-horizontal', color: '#6B7280' },
];

/**
 * Chart color palette for analytics
 */
export const CHART_COLORS = [
  '#6366F1', '#F97316', '#10B981', '#EC4899', '#EAB308',
  '#3B82F6', '#EF4444', '#8B5CF6', '#14B8A6', '#84CC16',
  '#06B6D4', '#F59E0B',
];

/**
 * Currency configuration
 */
export const CURRENCY = {
  symbol: '₹',
  code: 'INR',
  locale: 'en-IN',
};

/**
 * Date format constants
 */
export const DATE_FORMATS = {
  display: 'en-IN',
  iso: 'yyyy-MM-dd',
};

/**
 * Transaction type enum
 */
export const TRANSACTION_TYPE = {
  EXPENSE: 'expense',
  INCOME: 'income',
};
