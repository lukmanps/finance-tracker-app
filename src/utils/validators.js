/**
 * Validate transaction form fields.
 * Returns an object with field-level error messages, or null if valid.
 */
export const validateTransaction = ({ title, amount, categoryId, date }) => {
  const errors = {};

  if (!title || title.trim().length === 0) {
    errors.title = 'Title is required';
  } else if (title.trim().length > 100) {
    errors.title = 'Title must be 100 characters or less';
  }

  if (amount === null || amount === undefined || amount === '') {
    errors.amount = 'Amount is required';
  } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
    errors.amount = 'Amount must be a positive number';
  } else if (Number(amount) > 99999999) {
    errors.amount = 'Amount is too large';
  }

  if (!categoryId) {
    errors.categoryId = 'Please select a category';
  }

  if (!date) {
    errors.date = 'Date is required';
  }

  return Object.keys(errors).length > 0 ? errors : null;
};

/**
 * Validate category form fields.
 */
export const validateCategory = ({ name, icon, color }) => {
  const errors = {};

  if (!name || name.trim().length === 0) {
    errors.name = 'Category name is required';
  } else if (name.trim().length > 50) {
    errors.name = 'Name must be 50 characters or less';
  }

  if (!icon) {
    errors.icon = 'Icon is required';
  }

  if (!color) {
    errors.color = 'Color is required';
  }

  return Object.keys(errors).length > 0 ? errors : null;
};
