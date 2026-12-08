import mysql from 'mysql2/promise';
import crypto from 'crypto';

declare global {
  // eslint-disable-next-line no-var
  var __agriNexxaPool: mysql.Pool | undefined;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 15000,
  });
}

export const db: mysql.Pool =
  global.__agriNexxaPool ?? (global.__agriNexxaPool = createPool());

export function generateId(prefix = 'anx'): string {
  return `${prefix}${Date.now().toString(36)}${crypto.randomBytes(6).toString('hex')}`;
}
