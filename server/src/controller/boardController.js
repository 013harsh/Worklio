const WorkspaceModel = require("../model/workspaceModel");
const { findUserByEmail } = require("../model/postgres/pgUserSync");
const { emitWorkspaceEvent, emitUserEvent } = require("../socket/socket");

const parseIdParam = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const getWorkspaceWithAccessOrFail = async (
  req,
  res,
  { allowMember = false } = {},
) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid workspace ID.",
    });
    return null;
  }

  const workspace = await WorkspaceModel.findById(id);
  if (!workspace) {
    res.status(404).json({
      success: false,
      message: "Workspace not found.",
    });
    return null;
  }

  if (workspace.owner_id === req.user.id) {
    return workspace;
  }

  if (allowMember) {
    const role = await WorkspaceModel.hasAccess(workspace.id, req.user.id);
    if (role) return workspace;
  }

  res.status(403).json({
    success: false,
    message: "You do not have permission to access this workspace.",
  });
  return null;
};

const getOwnedWorkspaceOrFail = (req, res) =>
  getWorkspaceWithAccessOrFail(req, res, { allowMember: false });

// POST /api/workspaces
const createWorkspace = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Workspace name is required.",
      });
    }

    const workspace = await WorkspaceModel.create({
      name,
      description: typeof description === "string" ? description.trim() : "",
      owner_id: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Workspace created successfully.",
      workspace,
    });
  } catch (error) {
    console.error("Create Workspace Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/workspaces
const getAllWorkspaces = async (req, res) => {
  try {
    const workspaces = await WorkspaceModel.findByOwner(req.user.id);
    return res.status(200).json({
      success: true,
      workspaces,
    });
  } catch (error) {
    console.error("Get Workspaces Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/workspaces/:id
const getWorkspaceById = async (req, res) => {
  try {
    const workspace = await getWorkspaceWithAccessOrFail(req, res, {
      allowMember: true,
    });
    if (!workspace) return;

    return res.status(200).json({
      success: true,
      workspace,
    });
  } catch (error) {
    console.error("Get Workspace Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// PUT /api/workspaces/:id
const updateWorkspace = async (req, res) => {
  try {
    const existing = await getOwnedWorkspaceOrFail(req, res);
    if (!existing) return;

    const { name, description } = req.body;
    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        success: false,
        message: "Workspace name cannot be empty.",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Workspace description must be a string.",
      });
    }

    const workspace = await WorkspaceModel.update(existing.id, {
      name,
      description: description !== undefined ? description.trim() : undefined,
    });

    return res.status(200).json({
      success: true,
      message: "Workspace updated successfully.",
      workspace,
    });
  } catch (error) {
    console.error("Update Workspace Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// DELETE /api/workspaces/:id
const deleteWorkspace = async (req, res) => {
  try {
    const existing = await getOwnedWorkspaceOrFail(req, res);
    if (!existing) return;

    await WorkspaceModel.remove(existing.id);

    return res.status(200).json({
      success: true,
      message: "Workspace deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Workspace Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/workspaces/:id/members
const getWorkspaceMembers = async (req, res) => {
  try {
    const workspace = await getWorkspaceWithAccessOrFail(req, res, {
      allowMember: true,
    });
    if (!workspace) return;

    const members = await WorkspaceModel.getMembers(workspace.id);
    return res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    console.error("Get Members Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// POST /api/workspaces/:id/members
const inviteWorkspaceMember = async (req, res) => {
  try {
    const workspace = await getOwnedWorkspaceOrFail(req, res);
    if (!workspace) return;

    const { email, role = "Standard Contributor" } = req.body;
    if (!email || typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const targetUser = await findUserByEmail(email);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message:
          "No registered user found with this email. Only existing users can be invited.",
      });
    }

    if (targetUser.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You are already the owner of this workspace.",
      });
    }

    const result = await WorkspaceModel.inviteMember({
      workspaceId: workspace.id,
      userId: targetUser.id,
      invitedBy: req.user.id,
      role,
    });

    if (result.alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "This user is already a member of the workspace.",
      });
    }

    if (result.alreadyInvited) {
      return res.status(409).json({
        success: false,
        message: "An invitation is already pending for this user.",
      });
    }

    emitWorkspaceEvent(req, workspace.id, "members:updated");
    emitUserEvent(req, targetUser.id, "invitations:updated");

    return res.status(201).json({
      success: true,
      message: `Invitation sent to ${targetUser.email}.`,
      member: {
        ...result.member,
        name: targetUser.name,
        email: targetUser.email,
      },
    });
  } catch (error) {
    console.error("Invite Member Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// PUT /api/workspaces/:id/members/:memberId
const updateWorkspaceMemberRole = async (req, res) => {
  try {
    const workspace = await getOwnedWorkspaceOrFail(req, res);
    if (!workspace) return;

    const memberId = parseIdParam(req.params.memberId);
    const { role } = req.body;
    if (!memberId || !role) {
      return res.status(400).json({
        success: false,
        message: "Valid memberId and role are required.",
      });
    }

    const updated = await WorkspaceModel.updateMemberRole({
      workspaceId: workspace.id,
      memberId,
      role,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      member: updated,
    });
  } catch (error) {
    console.error("Update Member Role Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// DELETE /api/workspaces/:id/members/:memberId
const removeWorkspaceMember = async (req, res) => {
  try {
    const workspace = await getOwnedWorkspaceOrFail(req, res);
    if (!workspace) return;

    const memberId = parseIdParam(req.params.memberId);
    if (!memberId) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const removed = await WorkspaceModel.removeMember({
      workspaceId: workspace.id,
      memberId,
    });

    if (!removed) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member removed.",
    });
  } catch (error) {
    console.error("Remove Member Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/workspaces/invitations/pending
const getPendingInvitations = async (req, res) => {
  try {
    const invitations = await WorkspaceModel.getPendingInvitationsForUser(
      req.user.id,
    );
    return res.status(200).json({
      success: true,
      invitations,
    });
  } catch (error) {
    console.error("Get Invitations Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// POST /api/workspaces/invitations/:inviteId/respond
const respondToInvitation = async (req, res) => {
  try {
    const inviteId = parseIdParam(req.params.inviteId);
    const { action } = req.body;
    if (!inviteId || !["accept", "decline"].includes(action)) {
      return res.status(400).json({
        success: false,
        message:
          "Valid inviteId and action ('accept' or 'decline') are required.",
      });
    }

    const status = action === "accept" ? "accepted" : "declined";
    const invitation = await WorkspaceModel.respondToInvitation({
      inviteId,
      userId: req.user.id,
      status,
    });

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found.",
      });
    }

    emitWorkspaceEvent(req, invitation.workspace_id, "members:updated");

    return res.status(200).json({
      success: true,
      message:
        action === "accept"
          ? "Joined workspace successfully."
          : "Invitation declined.",
      invitation,
    });
  } catch (error) {
    console.error("Respond Invitation Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

module.exports = {
  createWorkspace,
  getAllWorkspaces,
  getWorkspaceById,
  updateWorkspace,
  deleteWorkspace,
  getWorkspaceMembers,
  inviteWorkspaceMember,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
  getPendingInvitations,
  respondToInvitation,
};
