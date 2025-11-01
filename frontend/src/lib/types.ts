// frontend/src/lib/types.ts

export type IssuedRecord = {
  id: string;
  subject: string;
  type: string;
  issuedAt: string;
  workerId: string;
};

export type IssuanceResponse =
  | {
      ok: true;
      data: {
        status: 'issued' | 'already-issued';
        record: IssuedRecord;
        message?: string;
      };
    }
  | {
      ok: false;
      error: { code: string; message: string };
    };