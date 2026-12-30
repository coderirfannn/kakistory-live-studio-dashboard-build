import { Pool, type QueryResultRow } from 'pg'

declare global {
  var __kakistoryPgPool: Pool | undefined
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set')
  }

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: { rejectUnauthorized: false },
  })
}

export function getPool(): Pool {
  if (!globalThis.__kakistoryPgPool) {
    globalThis.__kakistoryPgPool = createPool()
  }
  return globalThis.__kakistoryPgPool
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params)
  return result.rows
}
