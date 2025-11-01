import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { VerificationRecord } from '@kube/shared';

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'verification.sqlite');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

db.prepare(`
CREATE TABLE IF NOT EXISTS verifications (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  type TEXT NOT NULL,
  verifiedAt TEXT NOT NULL,
  result TEXT NOT NULL,
  issuanceWorkerId TEXT,
  issuanceTimestamp TEXT
)
`).run();

const selectByIdStmt = db.prepare(`
  SELECT id, subject, type, verifiedAt, result, issuanceWorkerId, issuanceTimestamp
  FROM verifications WHERE id = ?
`);

const upsertStmt = db.prepare(`
  INSERT INTO verifications (
    id, subject, type, verifiedAt, result, issuanceWorkerId, issuanceTimestamp
  ) VALUES (@id, @subject, @type, @verifiedAt, @result, @issuanceWorkerId, @issuanceTimestamp)
  ON CONFLICT(id) DO UPDATE SET
    verifiedAt = excluded.verifiedAt,
    result = excluded.result,
    issuanceWorkerId = excluded.issuanceWorkerId,
    issuanceTimestamp = excluded.issuanceTimestamp
`);

export function getVerification(id: string): VerificationRecord | null {
  const row = selectByIdStmt.get(id) as VerificationRecord | undefined;
  return row ?? null;
}

export function saveVerification(record: VerificationRecord): void {
  upsertStmt.run(record);
}