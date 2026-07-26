import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

const host = process.env.SQL_HOST || '127.0.0.1';
const user = process.env.SQL_USER || 'Restro';
const password = process.env.SQL_PASSWORD || 'Restro@123';
const database = process.env.SQL_DB_NAME || 'skybird_pos';
const port = parseInt(process.env.SQL_PORT || '5432', 10);

export const createPool = () => {
  return new Pool({
    host,
    user,
    password,
    database,
    port,
    connectionTimeoutMillis: 10000,
  });
};

const pool = createPool();

pool.on('error', (err) => {
  console.error('Unexpected error on idle SQL pool client:', err);
});

export const db = drizzle(pool, { schema });
