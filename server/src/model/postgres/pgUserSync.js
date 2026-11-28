const { pool } = require("../../db/postgresdb");

/**
 * Syncs a MongoDB user document to the PostgreSQL users table.
 * Called from the Mongoose post("save") hook in userModel.js.
 * Non-fatal — logs errors but never throws.
 */
async function syncUserToPostgres(doc) {
  try {
    await pool.query(
      `INSERT INTO users (name, email, password, role, status)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO UPDATE
         SET name   = EXCLUDED.name,
             role   = EXCLUDED.role,
             status = EXCLUDED.status`,
      [
        doc.name,
        doc.email, // already lowercase + trimmed by Mongoose
        doc.password, // already hashed
        doc.role,
        doc.status,
      ],
    );
    console.log("[pgUserSync] Synced user to PostgreSQL:", doc.email);
  } catch (err) {
    console.error("[pgUserSync] Non-fatal sync error:", err.message);
  }
}

module.exports = syncUserToPostgres;
