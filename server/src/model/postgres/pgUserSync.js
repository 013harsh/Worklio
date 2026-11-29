const { pool } = require("../../db/postgresdb");

const PUBLIC_USER_COLUMNS = "id, name, email, role, status, created_at";

async function syncUserToPostgres(doc) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [doc.name, doc.email, doc.password],
  );
  console.log("[pgUserSync] Synced user to PostgreSQL:", doc.email);
  return rows[0];
}

async function findUserByEmail(email, { includePassword = false } = {}) {
  const columns = includePassword
    ? `${PUBLIC_USER_COLUMNS}, password`
    : PUBLIC_USER_COLUMNS;
  const { rows } = await pool.query(
    `SELECT ${columns} FROM users WHERE LOWER(email) = $1 LIMIT 1`,
    [email.trim().toLowerCase()],
  );
  return rows[0] || null;
}

async function findUserById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1 LIMIT 1`,
    [numericId],
  );
  return rows[0] || null;
}

module.exports = syncUserToPostgres;
module.exports.findUserByEmail = findUserByEmail;
module.exports.findUserById = findUserById;
