import { Pool } from "pg";
import { config } from "dotenv";

if (!process.env.DATABASE_URL) config({ path: ".env.development", quiet: true });

const globalForDb = globalThis as unknown as { __pgPool?: Pool };

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não configurada");
  return (globalForDb.__pgPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    ssl: /sslmode=require/.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined,
  }));
}

export async function closePool() {
  await globalForDb.__pgPool?.end();
  globalForDb.__pgPool = undefined;
}
