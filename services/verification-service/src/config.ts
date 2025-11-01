import dotenv from 'dotenv';
// old: import os from 'node:os';
import os from 'os';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4002),
  serviceName: process.env.SERVICE_NAME || 'verification-service',
  workerId: process.env.WORKER_ID || process.env.POD_NAME || os.hostname(),
  nodeEnv: process.env.NODE_ENV || 'development',
  issuanceBaseUrl: process.env.ISSUANCE_BASE_URL || 'http://localhost:4001'
};