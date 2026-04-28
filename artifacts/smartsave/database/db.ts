import * as SQLite from "expo-sqlite";

const DB_NAME = "smartsave.db";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Lazily opens the SQLite database and creates the food table on first use.
 * Returns a cached promise so subsequent calls reuse the same connection.
 */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS food_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          purchaseDate TEXT NOT NULL,
          expiryDate TEXT NOT NULL,
          imageUri TEXT,
          status TEXT NOT NULL DEFAULT 'active',
          createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}
