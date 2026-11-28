const { pool } = require("../db/postgresdb");

/**
 * Board Model — stored in PostgreSQL
 * Schema: id (PK), title (VARCHAR NOT NULL), owner_id (FK → users.id)
 */

const findAll = async () => {
  const { rows } = await pool.query(
    `SELECT id, title, owner_id FROM boards ORDER BY id ASC`,
  );
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, title, owner_id FROM boards WHERE id = $1 LIMIT 1`,
    [Number(id)],
  );
  return rows[0] || null;
};

const findByOwner = async (ownerId) => {
  const { rows } = await pool.query(
    `SELECT id, title, owner_id FROM boards WHERE owner_id = $1 ORDER BY id ASC`,
    [Number(ownerId)],
  );
  return rows;
};

const create = async ({ title, owner_id }) => {
  const { rows } = await pool.query(
    `INSERT INTO boards (title, owner_id)
     VALUES ($1, $2)
     RETURNING id, title, owner_id`,
    [title.trim(), Number(owner_id)],
  );
  return rows[0];
};

const update = async (id, { title }) => {
  const { rows } = await pool.query(
    `UPDATE boards SET title = $1 WHERE id = $2
     RETURNING id, title, owner_id`,
    [title.trim(), Number(id)],
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM boards WHERE id = $1`,
    [Number(id)],
  );
  return rowCount > 0;
};

module.exports = {
  findAll,
  findById,
  findByOwner,
  create,
  update,
  remove,
};
