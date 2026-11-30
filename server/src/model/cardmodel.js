const { pool } = require("../db/postgresdb");

const CARD_COLUMNS =
  "id, title, description, position, list_id, priority, story_points, due_window, labels, assignee_ids, is_completed, completed_at, completed_by";

const findByList = async (listId) => {
  const { rows } = await pool.query(
    `SELECT ${CARD_COLUMNS}
     FROM cards
     WHERE list_id = $1 AND is_completed = FALSE
     ORDER BY position ASC`,
    [Number(listId)],
  );
  return rows;
};

const findCompletedByBoard = async (boardId) => {
  const { rows } = await pool.query(
    `SELECT c.id, c.title, c.description, c.position, c.list_id,
            c.priority, c.story_points, c.due_window, c.labels, c.assignee_ids,
            c.is_completed, c.completed_at, c.completed_by,
            l.title AS list_title,
            u.name AS completed_by_name
     FROM cards c
     JOIN lists l ON l.id = c.list_id
     LEFT JOIN users u ON u.id = c.completed_by
     WHERE l.board_id = $1 AND c.is_completed = TRUE
     ORDER BY c.completed_at DESC NULLS LAST, c.id DESC`,
    [Number(boardId)],
  );
  return rows;
};

const markCompleted = async (id, userId) => {
  const { rows } = await pool.query(
    `UPDATE cards
     SET is_completed = TRUE,
         completed_at = CURRENT_TIMESTAMP,
         completed_by = $2
     WHERE id = $1
     RETURNING ${CARD_COLUMNS}`,
    [Number(id), Number(userId)],
  );
  return rows[0] || null;
};

const findById = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${CARD_COLUMNS}
     FROM cards WHERE id = $1 LIMIT 1`,
    [Number(id)],
  );
  return rows[0] || null;
};

const create = async ({
  title,
  description = "",
  position,
  list_id,
  priority = "Medium",
  story_points = 0,
  due_window = "",
  labels = [],
  assignee_ids = [],
}) => {
  const { rows } = await pool.query(
    `INSERT INTO cards (title, description, position, list_id, priority, story_points, due_window, labels, assignee_ids)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${CARD_COLUMNS}`,
    [
      title.trim(),
      description,
      Number(position),
      Number(list_id),
      priority,
      Number(story_points) || 0,
      due_window,
      Array.isArray(labels) ? labels : [],
      Array.isArray(assignee_ids) ? assignee_ids.map(Number) : [],
    ],
  );
  return rows[0];
};

const update = async (
  id,
  {
    title,
    description,
    position,
    list_id,
    priority,
    story_points,
    due_window,
    labels,
    assignee_ids,
  },
) => {
  const fields = [];
  const values = [];
  let idx = 1;

  if (title !== undefined) {
    fields.push(`title = $${idx++}`);
    values.push(title.trim());
  }
  if (description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(description);
  }
  if (position !== undefined) {
    fields.push(`position = $${idx++}`);
    values.push(Number(position));
  }
  if (list_id !== undefined) {
    fields.push(`list_id = $${idx++}`);
    values.push(Number(list_id));
  }
  if (priority !== undefined) {
    fields.push(`priority = $${idx++}`);
    values.push(priority);
  }
  if (story_points !== undefined) {
    fields.push(`story_points = $${idx++}`);
    values.push(Number(story_points) || 0);
  }
  if (due_window !== undefined) {
    fields.push(`due_window = $${idx++}`);
    values.push(due_window);
  }
  if (labels !== undefined) {
    fields.push(`labels = $${idx++}`);
    values.push(Array.isArray(labels) ? labels : []);
  }
  if (assignee_ids !== undefined) {
    fields.push(`assignee_ids = $${idx++}`);
    values.push(Array.isArray(assignee_ids) ? assignee_ids.map(Number) : []);
  }

  if (fields.length === 0) return findById(id);

  values.push(Number(id));
  const { rows } = await pool.query(
    `UPDATE cards SET ${fields.join(", ")} WHERE id = $${idx}
     RETURNING ${CARD_COLUMNS}`,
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
  findCompletedByBoard,
  findById,
  create,
  update,
  markCompleted,
  remove,
};
