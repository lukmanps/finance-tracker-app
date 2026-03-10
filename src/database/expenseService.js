import { getDatabase } from './database';

/**
 * Create a new expense.
 */
export const createExpense = async ({ title, amount, categoryId, date, notes }) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO expenses (title, amount, category_id, date, notes) VALUES (?, ?, ?, ?, ?)',
    [title, amount, categoryId, date, notes || null]
  );
  return result.lastInsertRowId;
};

/**
 * Get expenses with joined category data.
 * Supports filtering by date range and category.
 * @param {Object} filters
 * @param {string} [filters.startDate]
 * @param {string} [filters.endDate]
 * @param {number} [filters.categoryId]
 * @param {string} [filters.search]
 * @param {string} [filters.sortBy] - 'date' or 'amount'
 * @param {string} [filters.sortOrder] - 'ASC' or 'DESC'
 * @param {number} [filters.limit]
 * @returns {Promise<Array>}
 */
export const getExpenses = async (filters = {}) => {
  const db = await getDatabase();
  let query = `
    SELECT e.*, c.name as category_name, c.icon as category_icon, c.color as category_color
    FROM expenses e
    LEFT JOIN categories c ON e.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.startDate) {
    query += ' AND e.date >= ?';
    params.push(filters.startDate);
  }
  if (filters.endDate) {
    query += ' AND e.date <= ?';
    params.push(filters.endDate);
  }
  if (filters.categoryId) {
    query += ' AND e.category_id = ?';
    params.push(filters.categoryId);
  }
  if (filters.search) {
    query += ' AND e.title LIKE ?';
    params.push(`%${filters.search}%`);
  }

  const sortBy = filters.sortBy === 'amount' ? 'e.amount' : 'e.date';
  const sortOrder = filters.sortOrder === 'ASC' ? 'ASC' : 'DESC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
  }

  return db.getAllAsync(query, params);
};

/**
 * Get a single expense by ID.
 */
export const getExpenseById = async (id) => {
  const db = await getDatabase();
  return db.getFirstAsync(
    `SELECT e.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
     WHERE e.id = ?`,
    [id]
  );
};

/**
 * Update an expense.
 */
export const updateExpense = async (id, { title, amount, categoryId, date, notes }) => {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE expenses SET title = ?, amount = ?, category_id = ?, date = ?, notes = ? WHERE id = ?',
    [title, amount, categoryId, date, notes || null, id]
  );
};

/**
 * Delete an expense.
 */
export const deleteExpense = async (id) => {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM expenses WHERE id = ?', [id]);
};

/**
 * Get total expenses for a date range.
 */
export const getTotalExpenses = async (startDate, endDate) => {
  const db = await getDatabase();
  const result = await db.getFirstAsync(
    'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date BETWEEN ? AND ?',
    [startDate, endDate]
  );
  return result.total;
};

/**
 * Get expenses grouped by category for a date range (for pie chart).
 */
export const getExpensesByCategory = async (startDate, endDate) => {
  const db = await getDatabase();
  return db.getAllAsync(
    `SELECT c.name, c.color, c.icon, COALESCE(SUM(e.amount), 0) as total
     FROM expenses e
     JOIN categories c ON e.category_id = c.id
     WHERE e.date BETWEEN ? AND ?
     GROUP BY e.category_id
     ORDER BY total DESC`,
    [startDate, endDate]
  );
};

/**
 * Get monthly expense totals for the last N months (for line chart).
 */
export const getMonthlyExpenses = async (months) => {
  const db = await getDatabase();
  const results = [];
  for (const month of months) {
    const result = await db.getFirstAsync(
      'SELECT COALESCE(SUM(amount), 0) as total FROM expenses WHERE date BETWEEN ? AND ?',
      [month.start, month.end]
    );
    results.push({ label: month.label, total: result.total });
  }
  return results;
};
