// lib/db.ts (пример для better-sqlite3)
import Database from 'better-sqlite3';

const globalForDb = globalThis as unknown as {
  sqlite: Database.Database | undefined;
};

export const sqlite = globalForDb.sqlite ?? new Database('../../data/sqlite.db');

// Включаем WAL-режим для ускорения и защиты от блокировок при параллельных запросах
sqlite.pragma('journal_mode = WAL');

if (process.env.NODE_ENV !== 'production') {
  globalForDb.sqlite = sqlite;
}
