require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function postgresdb() {
  try {
    await pool.query("SELECT NOW()");
    console.log("PostgreSQL connected successfully!");
  } catch (error) {
    console.error(error);
  }
}
module.exports = postgresdb;
