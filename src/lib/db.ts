import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

export const sql = neon(process.env.DATABASE_URL);

/** 
 * Creates/migrates the users table.
 * Handles both fresh installs and existing DBs from the old Python backend
 * (which used "hashed_password" column). We rename it to "password" if needed.
 */
export async function initDb() {
  // 1. Create table with new schema if it doesn't exist
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id                      SERIAL PRIMARY KEY,
      email                   TEXT UNIQUE NOT NULL,
      password                TEXT NOT NULL DEFAULT '',
      created_at              TIMESTAMPTZ DEFAULT NOW(),
      trial_expires_at        TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '3 days'),
      daily_requests_limit    INT DEFAULT 10,
      daily_requests_used     INT DEFAULT 0,
      last_request_date       DATE DEFAULT CURRENT_DATE,
      is_subscribed           BOOLEAN DEFAULT FALSE,
      plan_chosen             TEXT,
      subscription_start_date TIMESTAMPTZ,
      subscription_end_date   TIMESTAMPTZ
    )
  `;

  // 2. If migrating from old Python backend: rename hashed_password -> password
  try {
    await sql`
      ALTER TABLE users RENAME COLUMN hashed_password TO password
    `;
    console.log('Migrated: renamed hashed_password to password');
  } catch {
    // Column doesn't exist or already renamed — that's fine, ignore
  }

  // 3. Fix existing users who were migrated from Python backend with expired/null trials
  // Give them a fresh 3-day trial from now if their trial has already expired
  try {
    await sql`
      UPDATE users
      SET trial_expires_at = NOW() + INTERVAL '3 days'
      WHERE trial_expires_at < NOW()
        AND is_subscribed = FALSE
    `;
  } catch {
    // Ignore if column doesn't exist yet
  }

  // 4. Add any missing columns (safe to run multiple times)
  const migrations = [
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS trial_expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '3 days')`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_requests_limit INT DEFAULT 10`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_requests_used INT DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS last_request_date DATE DEFAULT CURRENT_DATE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS is_subscribed BOOLEAN DEFAULT FALSE`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_chosen TEXT`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_start_date TIMESTAMPTZ`,
    `ALTER TABLE users ADD COLUMN IF NOT EXISTS subscription_end_date TIMESTAMPTZ`,
  ];

  for (const migration of migrations) {
    try {
      await sql.unsafe(migration);
    } catch {
      // Column already exists — ignore
    }
  }
}

export interface DbUser {
  id: number;
  email: string;
  password: string;
  created_at: string;
  trial_expires_at: string;
  daily_requests_limit: number;
  daily_requests_used: number;
  last_request_date: string;
  is_subscribed: boolean;
  plan_chosen: string | null;
  subscription_start_date: string | null;
  subscription_end_date: string | null;
}

export async function getUserByEmail(email: string): Promise<DbUser | null> {
  const rows = await sql`SELECT * FROM users WHERE email = ${email} LIMIT 1`;
  return (rows[0] as DbUser) ?? null;
}

export async function getUserById(id: number): Promise<DbUser | null> {
  const rows = await sql`SELECT * FROM users WHERE id = ${id} LIMIT 1`;
  return (rows[0] as DbUser) ?? null;
}
