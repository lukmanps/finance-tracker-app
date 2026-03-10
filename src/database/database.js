import * as SQLite from 'expo-sqlite';
import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../utils/constants';

let db = null;

/**
 * Get or open the SQLite database instance.
 * @returns {SQLite.SQLiteDatabase}
 */
export const getDatabase = async () => {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('expense_tracker.db');
  return db;
};

/**
 * Initialize database: create tables, indexes, and seed default categories.
 * Called once on app startup.
 */
export const initDatabase = async () => {
  const database = await getDatabase();

  // Enable WAL mode for better concurrent read performance
  await database.execAsync('PRAGMA journal_mode = WAL;');

  // Create categories table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('expense', 'income'))
    );
  `);

  // Create expenses table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Create income table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS income (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Create reminders table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      due_date TEXT NOT NULL,
      is_paid INTEGER DEFAULT 0,
      notification_id TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Create indexes for performance
  await database.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
    CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category_id);
    CREATE INDEX IF NOT EXISTS idx_income_date ON income(date);
    CREATE INDEX IF NOT EXISTS idx_income_category ON income(category_id);
  `);

  // Seed default categories if table is empty
  const result = await database.getFirstAsync('SELECT COUNT(*) as count FROM categories');
  if (result.count === 0) {
    await seedDefaultCategories(database);
  }

  console.log('✅ Database initialized successfully');
  return database;
};

/**
 * Seed default expense and income categories.
 */
const seedDefaultCategories = async (database) => {
  const stmt = await database.prepareAsync(
    'INSERT INTO categories (name, icon, color, type) VALUES ($name, $icon, $color, $type)'
  );

  try {
    for (const cat of DEFAULT_EXPENSE_CATEGORIES) {
      await stmt.executeAsync({ $name: cat.name, $icon: cat.icon, $color: cat.color, $type: 'expense' });
    }
    for (const cat of DEFAULT_INCOME_CATEGORIES) {
      await stmt.executeAsync({ $name: cat.name, $icon: cat.icon, $color: cat.color, $type: 'income' });
    }
    console.log('✅ Default categories seeded');
  } finally {
    await stmt.finalizeAsync();
  }
};

/**
 * Reset the database (for development/testing).
 */
export const resetDatabase = async () => {
  const database = await getDatabase();
  await database.execAsync('DROP TABLE IF EXISTS expenses');
  await database.execAsync('DROP TABLE IF EXISTS income');
  await database.execAsync('DROP TABLE IF EXISTS reminders');
  await database.execAsync('DROP TABLE IF EXISTS categories');
  await initDatabase();
};
