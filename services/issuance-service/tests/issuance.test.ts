import request from 'supertest';
import express from 'express';
import { ok } from '../src/utils';
import { config } from '../src/config';
import { findCredential } from '../src/db';
import app from '../src/index'; // export app from index.ts

describe('Issuance API', () => {
  it('issues a new credential', async () => {
    const res = await request(app)
      .post('/api/issue')
      .send({ subject: 'alice@example.com', type: 'EmployeeCredential' });

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.status).toBe('issued');
  });

  it('returns already-issued for duplicate', async () => {
    const payload = { subject: 'bob@example.com', type: 'EmployeeCredential' };
    await request(app).post('/api/issue').send(payload);
    const res = await request(app).post('/api/issue').send(payload);

    expect(res.body.data.status).toBe('already-issued');
  });
});