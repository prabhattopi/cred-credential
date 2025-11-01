import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config';
import { logger } from './logger';
import { ok, err } from './utils';
import { getVerification, saveVerification } from './db';

// Use the shared lib for hash & types
import { hashCredential } from '@kube/shared';
import type { Credential, IssuedRecord, VerificationRecord } from '@kube/shared';

export const app = express(); // export for tests
app.use(express.json({ limit: '256kb' }));
app.use(cors());

app.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: config.serviceName, workerId: config.workerId });
});

app.post('/api/verify', async (req: Request<{}, {}, Credential>, res: Response) => {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json(err('Credential must be a JSON object'));
  }
  if (!body.subject || !body.type) {
    return res.status(400).json(err('Missing subject or type'));
  }

  const id = hashCredential(body);

  // 1) Check local cache first
  const cached = getVerification(id);
  if (cached?.result === 'valid') {
    return res.json(ok({
      valid: true,
      source: 'cache',
      issuanceWorkerId: cached.issuanceWorkerId,
      issuanceTimestamp: cached.issuanceTimestamp,
      verifiedBy: config.workerId,
      verifiedAt: new Date().toISOString()
    }));
  }

  // 2) Call issuance read-only endpoint
  try {
    const url = `${config.issuanceBaseUrl}/api/issued/${id}`;
    const r = await fetch(url, { method: 'GET' });

    if (r.ok) {
      const payload = await r.json() as { ok: boolean; data: { record: IssuedRecord } };
      const record = payload?.data?.record;
      if (!record) {
        logger.warn({ payload }, 'Issuance response missing record');
        return res.status(502).json(err('Bad response from issuance', 'UPSTREAM_BAD_RESPONSE'));
      }

      const verification: VerificationRecord = {
        id,
        subject: body.subject,
        type: body.type,
        verifiedAt: new Date().toISOString(),
        result: 'valid',
        issuanceWorkerId: record.workerId,
        issuanceTimestamp: record.issuedAt
      };
      saveVerification(verification);

      return res.json(ok({
        valid: true,
        source: 'issuance',
        issuanceWorkerId: record.workerId,
        issuanceTimestamp: record.issuedAt,
        verifiedBy: config.workerId,
        verifiedAt: verification.verifiedAt
      }));
    }

    // Not found from issuance
    const invalid: VerificationRecord = {
      id,
      subject: body.subject,
      type: body.type,
      verifiedAt: new Date().toISOString(),
      result: 'invalid'
    };
    saveVerification(invalid);

    return res.json(ok({
      valid: false,
      source: 'issuance',
      message: 'Credential not issued',
      verifiedBy: config.workerId,
      verifiedAt: invalid.verifiedAt
    }));
  } catch (e) {
    logger.error({ err: e }, 'Verification call failed');
    return res.status(502).json(err('Verification upstream error', 'UPSTREAM_ERROR'));
  }
});

app.use((e: any, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(e);
  res.status(500).json(err('Internal Server Error', 'INTERNAL'));
});

if (require.main === module) {
  app.listen(config.port, () => {
    logger.info(`${config.serviceName} listening on :${config.port}`);
  });
}

export default app;