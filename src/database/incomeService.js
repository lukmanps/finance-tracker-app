import { getDatabase } from './database';

/**
 * Create a new income record.
 */
export const createIncome = async ({ source, amount, categoryId, date, notes }) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO income (source, amount, category_id, date, notes) VALUES (?, ?, ?, ?, ?)',
    [source, amount, categoryId, date, notes || null]
  );
  return result.lastInsertRowId;
};

/**
 * Get income records with joined category data.
 * Supports filtering and sorting.
 */
export const getIncomes = async (filters = {}) => {
  const db = await getDatabase();
  let query = `
    SELECT i.*, c.name as category_name, c.icon as category_icon, c.color as category_color
    FROM income i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE 1=1
  `;
  const params = [];

  if (filters.startDate) {
    query += ' AND i.date >= ?';
    params.push(filters.startDate);
  }
  if (filters.endDate) {
    query += ' AND i.date <= ?';
    params.push(filters.endDate);
  }
  if (filters.categoryId) {
    query += ' AND i.category_id = ?';
    params.push(filters.categoryId);
  }
  if (filters.search) {
    query += ' AND i.source LIKE ?';
    params.push(`%${filters.search}%`);
  }

  const sortBy = filters.sortBy === 'amount' ? 'i.amount' : 'i.date';
  const sortOrder = filters.sortOrder === 'ASC' ? 'ASC' : 'DESC';
  query += ` ORDER BY ${sortBy} ${sortOrder}`;

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
  }

  return db.getAllAsync(query, params);
};

/**
 * Get a single income record by ID.
 */
export const getIncomeById = async (id) => {
  const db = await getDatabase();
  return db.getFirstAsync(
    `SELECT i.*, c.name as category_name, c.icon as category_icon, c.color as category_color
     FROM income i LEFT JOIN categories c ON i.category_id = c.id
     WHERE i.id = ?`,
    [id]
  );
};

/**
 * Update an income record.
 */
export const updateIncome = async (id, { source, amount, categoryId, date, notes }) => {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE income SET source = ?, amount = ?, category_id = ?, date = ?, notes = ? WHERE id = ?',
    [source, amount, categoryId, date, notes || null, id]
  );
};

/**
 * Delete an income record.
 */
export const deleteIncome = async (id) => {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM income WHERE id = ?', [id]);
};

/**
 * Get total income for a date range.
 */
export const getTotalIncome = async (startDate, endDate) => {
  const db = await getDatabase();
  const result = await db.getFirstAsync(
    'SELECT COALESCE(SUM(amount), 0) as total FROM income WHERE date BETWEEN ? AND ?',
    [startDate, endDate]
  );
  return result.total;
};

/**
 * Get monthly income totals (for bar chart comparison).
 */
export const getMonthlyIncome = async (months) => {
  const db = await getDatabase();
  const results = [];
  for (const month of months) {
    const result = await db.getFirstAsync(
      'SELECT COALESCE(SUM(amount), 0) as total FROM income WHERE date BETWEEN ? AND ?',
      [month.start, month.end]
    );
    results.push({ label: month.label, total: result.total });
  }
  return results;
};
