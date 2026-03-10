import { getDatabase } from './database';

/**
 * Add a new reminder to the database.
 * @param {Object} reminder
 * @param {string} reminder.title
 * @param {number} reminder.amount
 * @param {string} reminder.due_date ISO date string
 * @param {string} reminder.notification_id Optional ID from expo-notifications
 * @returns {Promise<number>} Returns the ID of the new inserted reminder.
 */
export const addReminder = async ({ title, amount, due_date, notification_id }) => {
  const db = await getDatabase();
  const result = await db.runAsync(
    'INSERT INTO reminders (title, amount, due_date, notification_id) VALUES (?, ?, ?, ?)',
    [title, amount, due_date, notification_id || null]
  );
  return result.lastInsertRowId;
};

/**
 * Get all reminders, sorted by due_date ascending.
 * @returns {Promise<Array>}
 */
export const getReminders = async () => {
  const db = await getDatabase();
  const results = await db.getAllAsync(
    'SELECT * FROM reminders ORDER BY is_paid ASC, due_date ASC'
  );
  return results;
};

/**
 * Mark a reminder as paid (is_paid = 1)
 * @param {number} id
 */
export const markReminderAsPaid = async (id) => {
  const db = await getDatabase();
  await db.runAsync('UPDATE reminders SET is_paid = 1 WHERE id = ?', [id]);
};

/**
 * Delete a reminder by ID.
 * @param {number} id
 */
export const deleteReminder = async (id) => {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM reminders WHERE id = ?', [id]);
};

/**
 * Update the notification_id of an existing reminder.
 * @param {number} id
 * @param {string} notification_id
 */
export const updateReminderNotificationId = async (id, notification_id) => {
  const db = await getDatabase();
  await db.runAsync('UPDATE reminders SET notification_id = ? WHERE id = ?', [notification_id, id]);
};
