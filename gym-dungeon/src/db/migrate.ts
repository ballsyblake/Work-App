import { SCHEMA_V1 } from './schema';
import { seed } from './seed';
import type { Db } from './types';

// Append-only. Never edit a shipped migration; add a new one.
const MIGRATIONS: ((db: Db) => Promise<void>)[] = [
  async (db) => db.execAsync(SCHEMA_V1),
  async (db) => seed(db),
];

export async function migrate(db: Db): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  let version = row?.user_version ?? 0;
  while (version < MIGRATIONS.length) {
    const step = MIGRATIONS[version];
    await db.withTransactionAsync(async () => {
      await step(db);
      // PRAGMA cannot take bound params; version is an internal integer.
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
    version += 1;
  }
}

export const SCHEMA_VERSION = MIGRATIONS.length;
