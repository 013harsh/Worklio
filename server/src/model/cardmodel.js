const { pool } = require("../db/postgresdb");

/**
 * Card Model — stored in PostgreSQL
 * Schema: id (PK), title (VARCHAR NOT NULL), description (TEXT),
 *         position (FLOAT NOT NULL), list_id (FK → lists.id)
 */

const findByList = async (listId) => {
  const { rows } = await pool.query(
    `SELECT id, title, description, position, list_id
     FROM cards WHERE list_id = $1 ORDER BY position ASC`,
    [Number(listId)],
  );
  return rows;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, title, description, position, list_id
     FROM cards WHERE id = $1 LIMIT 1`,
    [Number(id)],
  );
  return rows[0] || null;
};

const create = async ({ title, description = "", position, list_id }) => {
  const { rows } = await pool.query(
    `INSERT INTO cards (title, description, position, list_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, position, list_id`,
    [title.trim(), description, Number(position), Number(list_id)],
  );
  return rows[0];
};

const update = async (id, { title, description, position, list_id }) => {
  const fields = [];
  const values = [];
  let idx = 1;

  if (title !== undefined)       { fields.push(`title = $${idx++}`);       values.push(title.trim()); }
  if (description !== undefined) { fields.push(`description = $${idx++}`); values.push(description); }
  if (position !== undefined)    { fields.push(`position = $${idx++}`);    values.push(Number(position)); }
  if (list_id !== undefined)     { fields.push(`list_id = $${idx++}`);     values.push(Number(list_id)); }

  if (fields.length === 0) return findById(id);

  values.push(Number(id));
  const { rows } = await pool.query(
    `UPDATE cards SET ${fields.join(", ")} WHERE id = $${idx}
     RETURNING id, title, description, position, list_id`,
    values,
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM cards WHERE id = $1`,
    [Number(id)],
  );
  return rowCount > 0;
};

module.exports = {
  findByList,
  findById,
  create,
  update,
  remove,
};
