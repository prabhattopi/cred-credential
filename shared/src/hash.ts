import crypto from 'crypto';

export function hashCredential(obj: object): string {
  const canonical = JSON.stringify(obj);
  return crypto.createHash('sha256').update(canonical).digest('hex');
}