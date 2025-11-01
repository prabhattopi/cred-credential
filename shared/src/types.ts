export interface Credential {
  subject: string;
  type: string;
}
export interface IssuedRecord {
  id: string;
  subject: string;
  type: string;
  issuedAt: string;
  workerId: string;
}
export interface VerificationRecord {
  id: string;
  subject: string;
  type: string;
  verifiedAt: string;
  result: 'valid' | 'invalid';
  issuanceWorkerId?: string;
  issuanceTimestamp?: string;
}