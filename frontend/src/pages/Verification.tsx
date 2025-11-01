/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { z } from 'zod';
import { verifyCredential } from '../lib/api';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';

type VerificationResponse = {
  ok: boolean;
  data?: {
    valid: boolean;
    source: 'cache' | 'issuance';
    issuanceWorkerId?: string;
    issuanceTimestamp?: string;
    verifiedBy?: string;
    verifiedAt?: string;
    message?: string;
  };
  error?: { code: string; message: string };
};

const schema = z.object({
  subject: z.string().min(3, 'Subject is required'),
  type: z.string().min(3, 'Type is required')
});

export default function Verification() {
  const [subject, setSubject] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);
    setError(null);

    const parsed = schema.safeParse({ subject, type });
    if (!parsed.success) {
      // Zod v3: use .issues
      const msg = parsed.error.issues.map(i => i.message).join(', ');
      setError(msg);
      return;
    }

    try {
      setLoading(true);
      const res = await verifyCredential({ subject, type });
      setResult(res);
    } catch (e: any) {
      setError(e?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <h2>Verify Credential</h2>
      <form onSubmit={handleSubmit}>
        <FormField label="Subject" value={subject} onChange={setSubject} placeholder="alice@example.com" />
        <FormField label="Type" value={type} onChange={setType} placeholder="EmployeeCredential" />
        <button disabled={loading} type="submit" style={{ padding: '10px 16px' }}>
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>

      {error && <Alert kind="error">{error}</Alert>}
      {result && (
        <Alert kind={result?.data?.valid ? 'success' : 'info'}>
          <pre style={{ margin: 0 }}>{JSON.stringify(result, null, 2)}</pre>
        </Alert>
      )}
    </div>
  );
}