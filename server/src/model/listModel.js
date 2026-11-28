const { pool } = require("../db/postgresdb");

/**
 * List Model — stored in PostgreSQL
 * Schema: id (PK), title (VARCHAR), position (FLOAT), board_id (FK → boards.id)
 */

const findByBoard = async (boardId) => {
  const { rows } = await pool.query(
    `SELECT id, title, position, board_id
     FROM lists WHERE board_id = $1
     ORDER BY position ASC`,
    [Number(boardId)],
  );
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, title, position, board_id FROM lists WHERE id = $1 LIMIT 1`,
    [Number(id)],
  );
  return rows[0] || null;
};

const create = async ({ title, position, board_id }) => {
  const { rows } = await pool.query(
    `INSERT INTO lists (title, position, board_id)
     VALUES ($1, $2, $3)
     RETURNING id, title, position, board_id`,
    [title.trim(), Number(position), Number(board_id)],
  );
  return rows[0];
};

const update = async (id, { title, position }) => {
  const fields = [];
  const values = [];
  let idx = 1;

  if (title !== undefined) { fields.push(`title = $${idx++}`); values.push(title.trim()); }
  if (position !== undefined) { fields.push(`position = $${idx++}`); values.push(Number(position)); }

  if (fields.length === 0) return findById(id);

  values.push(Number(id));
  const { rows } = await pool.query(
    `UPDATE lists SET ${fields.join(", ")} WHERE id = $${idx}
     RETURNING id, title, position, board_id`,
    values,
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM lists WHERE id = $1`,
    [Number(id)],
  );
  return rowCount > 0;
};

module.exports = {
  findByBoard,
  findById,
  create,
  update,
  remove,
};
