const BoardModel = require("../model/boardmodel");
const WorkspaceModel = require("../model/workspaceModel");

const parseIdParam = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const getOwnedBoardOrFail = async (req, res) => {
  const id = parseIdParam(req.params.id);
  if (!id) {
    res.status(400).json({ success: false, message: "Invalid board ID." });
    return null;
  }

  const existing = await BoardModel.findById(id);
  if (!existing) {
    res.status(404).json({ success: false, message: "Board not found." });
    return null;
  }

  if (existing.owner_id !== req.user.id) {
    res.status(403).json({ success: false, message: "Forbidden." });
    return null;
  }

  return existing;
};

const getBoards = async (req, res) => {
  try {
    const { workspace_id } = req.query;
    if (workspace_id) {
      const role = await WorkspaceModel.hasAccess(workspace_id, req.user.id);
      if (!role) {
        return res.status(403).json({ success: false, message: "Forbidden." });
      }
      const boards = await BoardModel.findByWorkspace(workspace_id);
      return res.status(200).json({ success: true, boards });
    }

    const boards = await BoardModel.findByOwner(req.user.id);
    return res.status(200).json({ success: true, boards });
  } catch (error) {
    console.error("Get Boards Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  }
};

// POST /api/boards
const createBoard = async (req, res) => {
  try {
    const { title, workspace_id } = req.body;
    if (!title || typeof title !== "string" || !title.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Board title is required." });
    }

    if (workspace_id) {
      const role = await WorkspaceModel.hasAccess(workspace_id, req.user.id);
      if (!role) {
        return res.status(403).json({ success: false, message: "Forbidden." });
      }
    }

    const board = await BoardModel.create({
      title,
      owner_id: req.user.id,
      workspace_id: workspace_id || null,
    });
    return res
      .status(201)
      .json({ success: true, message: "Board created successfully.", board });
  } catch (error) {
    console.error("Create Board Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  }
};

// PUT /api/boards/:id
const updateBoard = async (req, res) => {
  try {
    const existing = await getOwnedBoardOrFail(req, res);
    if (!existing) return;

    const { title } = req.body;
    if (!title || typeof title !== "string" || !title.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Board title is required." });
    }

    const board = await BoardModel.update(existing.id, { title });
    return res.status(200).json({ success: true, board });
  } catch (error) {
    console.error("Update Board Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  }
};

// DELETE /api/boards/:id
const deleteBoard = async (req, res) => {
  try {
    const existing = await getOwnedBoardOrFail(req, res);
    if (!existing) return;

    await BoardModel.remove(existing.id);
    return res
      .status(200)
      .json({ success: true, message: "Board deleted successfully." });
  } catch (error) {
    console.error("Delete Board Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  }
};

module.exports = {
  getBoards,
  createBoard,
  updateBoard,
  deleteBoard,
};
