const { pool } = require("../db/postgresdb");

const WORKSPACE_COLUMNS =
  "id, name, description, owner_id, created_at, updated_at";

const create = async ({ name, description = "", owner_id }) => {
  const { rows } = await pool.query(
    `INSERT INTO workspaces (name, description, owner_id)
     VALUES ($1, $2, $3)
     RETURNING ${WORKSPACE_COLUMNS}`,
    [name.trim(), description, Number(owner_id)],
  );
  return rows[0];
};

/**
 * Returns all workspaces the user owns or has accepted membership in.
 */
const findByUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT DISTINCT w.id, w.name, w.description, w.owner_id, w.created_at, w.updated_at,
            CASE
              WHEN w.owner_id = $1 THEN 'Workspace Admin'
              ELSE wm.role
            END AS my_role
     FROM workspaces w
     LEFT JOIN workspace_members wm
       ON wm.workspace_id = w.id
      AND wm.user_id = $1
      AND wm.status = 'accepted'
     WHERE w.owner_id = $1 OR wm.id IS NOT NULL
     ORDER BY w.id DESC`,
    [Number(userId)],
  );
  return rows;
};

const findByOwner = async (ownerId) => findByUser(ownerId);

const findById = async (id) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  const { rows } = await pool.query(
    `SELECT ${WORKSPACE_COLUMNS} FROM workspaces WHERE id = $1 LIMIT 1`,
    [numericId],
  );
  return rows[0] || null;
};

/**
 * Checks whether userId owns or is an accepted member of workspaceId.
 * Returns role string if allowed, or null if not.
 */
const hasAccess = async (workspaceId, userId) => {
  const ws = await findById(workspaceId);
  if (!ws) return null;
  if (ws.owner_id === Number(userId)) return "Workspace Admin";

  const { rows } = await pool.query(
    `SELECT role FROM workspace_members
     WHERE workspace_id = $1 AND user_id = $2 AND status = 'accepted'
     LIMIT 1`,
    [Number(workspaceId), Number(userId)],
  );
  return rows[0]?.role || null;
};

const update = async (id, { name, description }) => {
  const fields = [];
  const values = [];

  if (name !== undefined) {
    values.push(name.trim());
    fields.push(`name = $${values.length}`);
  }
  if (description !== undefined) {
    values.push(description);
    fields.push(`description = $${values.length}`);
  }

  if (fields.length === 0) {
    return findById(id);
  }

  fields.push("updated_at = CURRENT_TIMESTAMP");
  values.push(Number(id));

  const { rows } = await pool.query(
    `UPDATE workspaces
     SET ${fields.join(", ")}
     WHERE id = $${values.length}
     RETURNING ${WORKSPACE_COLUMNS}`,
    values,
  );
  return rows[0] || null;
};

const remove = async (id) => {
  const { rowCount } = await pool.query(
    `DELETE FROM workspaces WHERE id = $1`,
    [Number(id)],
  );
  return rowCount > 0;
};

const getMembers = async (workspaceId) => {
  const { rows: ownerRows } = await pool.query(
    `SELECT 0 AS id, w.id AS workspace_id, u.id AS user_id,
            'Workspace Admin'::varchar AS role, 'accepted'::varchar AS status,
            w.created_at, u.name, u.email, TRUE AS is_owner
     FROM workspaces w
     JOIN users u ON u.id = w.owner_id
     WHERE w.id = $1`,
    [Number(workspaceId)],
  );

  const { rows: memberRows } = await pool.query(
    `SELECT wm.id, wm.workspace_id, wm.user_id, wm.role, wm.status, wm.created_at,
            u.name, u.email, FALSE AS is_owner
     FROM workspace_members wm
     JOIN users u ON u.id = wm.user_id
     WHERE wm.workspace_id = $1
     ORDER BY wm.created_at DESC`,
    [Number(workspaceId)],
  );

  return [...ownerRows, ...memberRows];
};

const inviteMember = async ({ workspaceId, userId, invitedBy, role }) => {
  const existing = await pool.query(
    `SELECT id, status FROM workspace_members
     WHERE workspace_id = $1 AND user_id = $2 LIMIT 1`,
    [Number(workspaceId), Number(userId)],
  );

  if (existing.rows[0]?.status === "accepted") {
    return { alreadyMember: true };
  }

  if (existing.rows[0]?.status === "pending") {
    return { alreadyInvited: true };
  }

  const { rows } = await pool.query(
    `INSERT INTO workspace_members (workspace_id, user_id, invited_by, role, status)
     VALUES ($1, $2, $3, $4, 'pending')
     ON CONFLICT (workspace_id, user_id) DO UPDATE
       SET role = EXCLUDED.role,
           invited_by = EXCLUDED.invited_by,
           status = 'pending',
           updated_at = CURRENT_TIMESTAMP
     RETURNING id, workspace_id, user_id, role, status, created_at`,
    [Number(workspaceId), Number(userId), Number(invitedBy), role],
  );
  return { member: rows[0] };
};

const getPendingInvitationsForUser = async (userId) => {
  const { rows } = await pool.query(
    `SELECT wm.id, wm.workspace_id, wm.role, wm.status, wm.created_at,
            w.name AS workspace_name,
            inv.name AS inviter_name,
            inv.email AS inviter_email
     FROM workspace_members wm
     JOIN workspaces w ON w.id = wm.workspace_id
     LEFT JOIN users inv ON inv.id = wm.invited_by
     WHERE wm.user_id = $1 AND wm.status = 'pending'
     ORDER BY wm.created_at DESC`,
    [Number(userId)],
  );
  return rows;
};

const respondToInvitation = async ({ inviteId, userId, status }) => {
  const { rows } = await pool.query(
    `UPDATE workspace_members
     SET status = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND user_id = $3 AND status = 'pending'
     RETURNING id, workspace_id, user_id, role, status`,
    [status, Number(inviteId), Number(userId)],
  );
  return rows[0] || null;
};

const updateMemberRole = async ({ workspaceId, memberId, role }) => {
  const { rows } = await pool.query(
    `UPDATE workspace_members
     SET role = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2 AND workspace_id = $3
     RETURNING id, workspace_id, user_id, role, status`,
    [role, Number(memberId), Number(workspaceId)],
  );
  return rows[0] || null;
};

const removeMember = async ({ workspaceId, memberId }) => {
  const { rowCount } = await pool.query(
    `DELETE FROM workspace_members WHERE id = $1 AND workspace_id = $2`,
    [Number(memberId), Number(workspaceId)],
  );
  return rowCount > 0;
};

module.exports = {
  create,
  findByUser,
  findByOwner,
  findById,
  hasAccess,
  update,
  remove,
  getMembers,
  inviteMember,
  getPendingInvitationsForUser,
  respondToInvitation,
  updateMemberRole,
  removeMember,
};
