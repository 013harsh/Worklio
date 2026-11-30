const { pool } = require("../db/postgresdb");
const syncUserToPostgres = require("../model/postgres/pgUserSync");
const bcrypt = require("bcrypt");

const TOsavePostgre = async (doc) => {
  const { name, email, password } = doc;

  const normalizedEmail = email.trim().toLowerCase();

  const existing = await pool.query(
    "SELECT id FROM users WHERE email = $1 LIMIT 1",
    [normalizedEmail],
  );

  if (existing.rows.length > 0) {
    const err = new Error("User already exists in PostgreSQL.");
    err.statusCode = 409;
    throw err;
  }
  const hashedPassword = await bcrypt.hash(password, 12);

  const user = {
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
  };

  return await syncUserToPostgres(user);
};

module.exports = { TOsavePostgre };
