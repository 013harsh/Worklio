require("dotenv").config();
const { Pool } = require("pg");

const useConnectionString = Boolean(process.env.DATABASE_URL);
const useSsl =
  process.env.DB_SSL === "true" ||
  (useConnectionString &&
    !process.env.DATABASE_URL.includes("localhost") &&
    !process.env.DATABASE_URL.includes("127.0.0.1"));

const pool = useConnectionString
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    })
  : new Pool({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT) || 5432,
      ...(useSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });

async function ensureTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'member',
      avatar TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'active',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS workspaces (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS boards (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      workspace_id INTEGER REFERENCES workspaces(id) ON DELETE CASCADE
    );
  `);
  await pool.query(`
    ALTER TABLE boards
      ADD COLUMN IF NOT EXISTS workspace_id INTEGER REFERENCES workspaces(id) ON DELETE CASCADE;
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS workspace_members (
      id SERIAL PRIMARY KEY,
      workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      invited_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      role VARCHAR(40) NOT NULL DEFAULT 'Standard Contributor',
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (workspace_id, user_id)
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS lists (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      position DOUBLE PRECISION NOT NULL,
      board_id INTEGER REFERENCES boards(id) ON DELETE CASCADE
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cards (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT DEFAULT '',
      position DOUBLE PRECISION NOT NULL,
      list_id INTEGER REFERENCES lists(id) ON DELETE CASCADE,
      priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
      story_points INTEGER NOT NULL DEFAULT 0,
      due_window VARCHAR(100) NOT NULL DEFAULT '',
      labels TEXT[] NOT NULL DEFAULT '{}',
      assignee_ids INTEGER[] NOT NULL DEFAULT '{}',
      is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      completed_at TIMESTAMP,
      completed_by INTEGER REFERENCES users(id) ON DELETE SET NULL
    );
  `);
  await pool.query(`
    ALTER TABLE cards
      ADD COLUMN IF NOT EXISTS priority VARCHAR(20) NOT NULL DEFAULT 'Medium',
      ADD COLUMN IF NOT EXISTS story_points INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS due_window VARCHAR(100) NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS labels TEXT[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS assignee_ids INTEGER[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS is_completed BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS completed_by INTEGER REFERENCES users(id) ON DELETE SET NULL;
  `);
}

async function connectPostgres() {
  if (!process.env.DATABASE_URL && !process.env.DB_HOST) {
    throw new Error(
      "Database environment variables are not set. Add DATABASE_URL (or DB_HOST, DB_USER, DB_NAME, DB_PASSWORD) in Render Environment settings.",
    );
  }
  try {
    await pool.query("SELECT NOW()");
    await ensureTables();
    console.log("PostgreSQL connected");
  } catch (error) {
    console.error("PostgreSQL connection error:", error?.message || error);
    throw error;
  }
}

module.exports = connectPostgres;
module.exports.pool = pool;
