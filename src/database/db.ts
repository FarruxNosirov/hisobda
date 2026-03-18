import { open } from '@op-engineering/op-sqlite';
import { generateUUID } from '../utils/uuid';

const DB_NAME = 'hisobda_v2.db';

let db: ReturnType<typeof open> | null = null;

export function getDb() {
  if (db) return db;

  db = open({ name: DB_NAME });
  initTables();
  runMigrations();
  return db;
}

function initTables() {
  const database = db!;

  database.executeSync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firstName TEXT NOT NULL,
      familyName TEXT NOT NULL,
      createdAt TEXT NOT NULL
    )
  `);

  database.executeSync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      type TEXT NOT NULL DEFAULT 'expense',
      categoryId TEXT NOT NULL DEFAULT '',
      categoryName TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL,
      note TEXT DEFAULT '',
      date TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL DEFAULT ''
    )
  `);

  database.executeSync(`
    CREATE TABLE IF NOT EXISTS savings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uuid TEXT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      fromMonth TEXT NOT NULL,
      note TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    )
  `);

  database.executeSync(`
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tableName TEXT NOT NULL,
      recordId INTEGER NOT NULL,
      recordUuid TEXT NOT NULL,
      action TEXT NOT NULL,
      payload TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'pending',
      retryCount INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      syncedAt TEXT
    )
  `);
}

function runMigrations() {
  const database = db!;

  // Transactions jadvaliga yangi ustunlar
  const transactionColumns = [
    { name: 'categoryId', def: "TEXT NOT NULL DEFAULT ''" },
    { name: 'categoryName', def: "TEXT NOT NULL DEFAULT ''" },
    { name: 'createdAt', def: "TEXT NOT NULL DEFAULT ''" },
  ];

  for (const col of transactionColumns) {
    try {
      database.executeSync(`ALTER TABLE transactions ADD COLUMN ${col.name} ${col.def}`);
    } catch {
      // ustun allaqachon mavjud
    }
  }

  // UUID ustunlarini qo'shish
  const uuidMigrations = [
    { table: 'users' },
    { table: 'transactions' },
  ];

  for (const m of uuidMigrations) {
    try {
      database.executeSync(`ALTER TABLE ${m.table} ADD COLUMN uuid TEXT`);
    } catch {
      // ustun allaqachon mavjud
    }
  }

  // Mavjud rowlarga UUID backfill
  backfillUUIDs(database);
}

function backfillUUIDs(database: ReturnType<typeof open>) {
  const tables = ['users', 'transactions'];
  for (const table of tables) {
    const result = database.executeSync(
      `SELECT id FROM ${table} WHERE uuid IS NULL`,
    );
    for (const row of result.rows ?? []) {
      const id = (row as any).id;
      database.executeSync(
        `UPDATE ${table} SET uuid = ? WHERE id = ?`,
        [generateUUID(), id],
      );
    }
  }
}
