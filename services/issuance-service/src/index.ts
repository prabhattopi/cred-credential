import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config';
import { logger } from './logger';
import { findCredential, insertCredential } from './db';
import { hashCredential, Credential, IssuedRecord } from '@kube/shared';
import { ok, err } from './utils';

export const app = express(); // export for tests
app.use(express.json({ limit: '256kb' }));
app.use(cors());

app.get('/healthz', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: config.serviceName, workerId: config.workerId });
});

app.post('/api/issue', (req: Request<{}, {}, Credential>, res: Response) => {
  const body = req.body;
  if (!body.subject || !body.type) {
    return res.status(400).json(err('Missing subject or type'));
  }

  const id = hashCredential(body);
  const existing = findCredential(id);

  if (existing) {
    return res.json(ok({
      status: 'already-issued',
      record: existing,
      message: `credential already issued by ${existing.workerId}`
    }));
  }

  const record: IssuedRecord = {
    id,
    subject: body.subject,
    type: body.type,
    issuedAt: new Date().toISOString(),
    workerId: config.workerId
  };

  insertCredential(record);
  logger.info({ record }, 'Credential issued');

  return res.json(ok({
    status: 'issued',
    record,
    message: `credential issued by ${config.workerId}`
  }));
});

// NEW: read-only check by hash id
app.get('/api/issued/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  const existing = findCredential(id);
  if (!existing) {
    return res.status(404).json(err('Credential not found', 'NOT_FOUND'));
  }
  return res.json(ok({ record: existing }));
});

app.use((e: any, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(e);
  res.status(500).json(err('Internal Server Error', 'INTERNAL'));
});

// start only when run directly
if (require.main === module) {
  app.listen(config.port, () => {
    logger.info(`${config.serviceName} listening on :${config.port}`);
  });
}

export default app;