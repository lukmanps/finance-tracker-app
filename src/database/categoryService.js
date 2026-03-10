import { getDatabase } from './database';

/**
 * Get all categories, optionally filtered by type.
 * @param {string} [type] - 'expense' or 'income' (optional)
 * @returns {Promise<Array>}
 */
export const getCategories = async (type = null) => {
  const db = await getDatabase();
  if (type) {
    return db.getAllAsync('SELECT * FROM categories WHERE type = ? ORDER BY name', [type]);
  }
  return db.getAllAsync('SELECT * FROM categories ORDER BY type, name');
};

/**
 * Get a single category by ID.
 */
export const getCategoryById = async (id) => {
  const db = await getDatabase();
  return db.getFirstAsync('SELECT * FROM categories WHERE id = ?', [id]);
};

/**
 * Create a new category.
 */
export const createCategory = async ({ name, icon, color, type }) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)',
    [name, icon, color, type]
  );
  return { id: result.lastInsertRowId, name, icon, color, type };
};

/**
 * Update an existing category.
 */
export const updateCategory = async (id, { name, icon, color }) => {
  const db = await getDatabase();
  await db.runAsync(
    'UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?',
    [name, icon, color, id]
  );
};

/**
 * Delete a category by ID.
 * Note: This will fail if transactions reference this category.
 */
export const deleteCategory = async (id) => {
  const db = await getDatabase();
  // Check if any transactions use this category
  const expenseCount = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM expenses WHERE category_id = ?', [id]
  );
  const incomeCount = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM income WHERE category_id = ?', [id]
  );

  if (expenseCount.count > 0 || incomeCount.count > 0) {
    throw new Error('Cannot delete category: it is used by existing transactions.');
  }

  await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
};
