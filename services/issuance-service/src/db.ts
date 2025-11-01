import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { IssuedRecord } from '@kube/shared';
// import { config } from './config'; // keep if you plan to use env for DB path

// (Optional) persist DB inside a 'data' folder so you can mount a volume cleanly
const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'issuance.sqlite');
const db = new Database(dbPath);

// (Optional but recommended for reliability)
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

// Create table if not exists
db.prepare(`
CREATE TABLE IF NOT EXISTS credentials (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  type TEXT NOT NULL,
  issuedAt TEXT NOT NULL,
  workerId TEXT NOT NULL
)
`).run();

// Pre-prepare statements to avoid re-parsing
const selectByIdStmt = db.prepare(
  'SELECT id, subject, type, issuedAt, workerId FROM credentials WHERE id = ?'
);
const insertStmt = db.prepare(`
  INSERT INTO credentials (id, subject, type, issuedAt, workerId)
  VALUES (@id, @subject, @type, @issuedAt, @workerId)
`);

export function findCredential(id: string): IssuedRecord | null {
  // Explicitly assert to the expected shape; better-sqlite3 returns `any`
  const row = selectByIdStmt.get(id) as IssuedRecord | undefined;
  return row ?? null;
}

export function insertCredential(record: IssuedRecord): void {
  insertStmt.run(record);
}