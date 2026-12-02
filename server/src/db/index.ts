import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema.js'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  console.warn(
    'Warning: DATABASE_URL is not set. Copy server/.env.example to server/.env before querying PostgreSQL.',
  )
}

export const pool = new pg.Pool({
  connectionString: databaseUrl,
})

export const db = drizzle(pool, { schema })
