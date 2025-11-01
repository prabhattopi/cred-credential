import request from 'supertest';
import http from 'http';
import issuanceApp from '../../issuance-service/src/index'; // relative import for monorepo tests
import verificationApp from '../src/index';

let issuanceServer: http.Server;
let issuancePort: number;

beforeAll(async () => {
  issuanceServer = issuanceApp.listen(0); // random available port
  await new Promise<void>(resolve => issuanceServer.once('listening', resolve));
  const address = issuanceServer.address();
  if (address && typeof address !== 'string') {
    issuancePort = address.port;
    // Set env for verification before importing config within app
    process.env.ISSUANCE_BASE_URL = `http://127.0.0.1:${issuancePort}`;
  }
});

afterAll(async () => {
  issuanceServer?.close();
});

describe('Verification API', () => {
  const credential = { subject: 'carol@example.com', type: 'EmployeeCredential' };

  it('returns invalid when credential not issued', async () => {
    const res = await request(verificationApp).post('/api/verify').send(credential);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.valid).toBe(false);
  });

  it('returns valid after issuance and includes worker & timestamp', async () => {
    // Issue first
    const issue = await request(issuanceApp).post('/api/issue').send(credential);
    expect(issue.body.data.status).toBe('issued');

    // Verify
    const res = await request(verificationApp).post('/api/verify').send(credential);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.valid).toBe(true);
    expect(res.body.data.issuanceWorkerId).toBeDefined();
    expect(res.body.data.issuanceTimestamp).toBeDefined();
    expect(res.body.data.source).toBe('issuance');

    // Verify again (should hit cache)
    const res2 = await request(verificationApp).post('/api/verify').send(credential);
    expect(res2.body.data.valid).toBe(true);
    expect(res2.body.data.source).toBe('cache');
  });
});