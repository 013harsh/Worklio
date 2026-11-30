const ListModel = require("../model/listModel");
const BoardModel = require("../model/boardmodel");
const WorkspaceModel = require("../model/workspaceModel");
const { emitWorkspaceEvent } = require("../socket/socket");

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const verifyBoardOwnership = async (boardId, userId, res) => {
  const parsedBoardId = parseId(boardId);
  if (!parsedBoardId) {
    res.status(400).json({
      success: false,
      message: "Invalid board_id.",
    });
    return null;
  }

  const board = await BoardModel.findById(parsedBoardId);
  if (!board) {
    res.status(404).json({
      success: false,
      message: "Board not found.",
    });
    return null;
  }

  if (board.owner_id !== userId) {
    const wsRole = board.workspace_id
      ? await WorkspaceModel.hasAccess(board.workspace_id, userId)
      : null;
    if (!wsRole) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this board.",
      });
      return null;
    }
  }

  return board;
};

const getOwnedListOrFail = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid list ID.",
    });
    return null;
  }

  const list = await ListModel.findById(id);
  if (!list) {
    res.status(404).json({
      success: false,
      message: "List not found.",
    });
    return null;
  }

  const board = await verifyBoardOwnership(list.board_id, req.user.id, res);
  if (!board) return null;

  return list;
};

// POST /api/lists
const createList = async (req, res) => {
  try {
    const { title, position, board_id } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "List title is required.",
      });
    }

    const board = await verifyBoardOwnership(board_id, req.user.id, res);
    if (!board) return;

    let resolvedPosition = 0;
    if (position !== undefined) {
      if (!Number.isFinite(Number(position))) {
        return res.status(400).json({
          success: false,
          message: "position must be a valid number.",
        });
      }
      resolvedPosition = Number(position);
    } else {
      const existingLists = await ListModel.findByBoard(board.id);
      resolvedPosition = (existingLists.length + 1) * 1000;
    }

    const list = await ListModel.create({
      title,
      position: resolvedPosition,
      board_id: board.id,
    });

    emitWorkspaceEvent(req, board.workspace_id, "board:updated");

    return res.status(201).json({
      success: true,
      message: "List created successfully.",
      list,
    });
  } catch (error) {
    console.error("Create List Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/lists?board_id=1  OR  GET /api/lists/board/:boardId
const getListsByBoard = async (req, res) => {
  try {
    const rawBoardId = req.params.boardId ?? req.query.board_id;
    const board = await verifyBoardOwnership(rawBoardId, req.user.id, res);
    if (!board) return;

    const lists = await ListModel.findByBoard(board.id);
    return res.status(200).json({
      success: true,
      lists,
    });
  } catch (error) {
    console.error("Get Lists Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/lists/:id
const getListById = async (req, res) => {
  try {
    const list = await getOwnedListOrFail(req, res);
    if (!list) return;

    return res.status(200).json({
      success: true,
      list,
    });
  } catch (error) {
    console.error("Get List Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// PUT /api/lists/:id
const updateList = async (req, res) => {
  try {
    const existing = await getOwnedListOrFail(req, res);
    if (!existing) return;

    const { title, position } = req.body;
    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "List title cannot be empty.",
      });
    }

    if (position !== undefined && !Number.isFinite(Number(position))) {
      return res.status(400).json({
        success: false,
        message: "position must be a valid number.",
      });
    }

    const list = await ListModel.update(existing.id, { title, position });
    const board = await BoardModel.findById(existing.board_id);
    emitWorkspaceEvent(req, board?.workspace_id, "board:updated");
    return res.status(200).json({
      success: true,
      message: "List updated successfully.",
      list,
    });
  } catch (error) {
    console.error("Update List Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// DELETE /api/lists/:id
const deleteList = async (req, res) => {
  try {
    const existing = await getOwnedListOrFail(req, res);
    if (!existing) return;

    const board = await BoardModel.findById(existing.board_id);
    await ListModel.remove(existing.id);
    emitWorkspaceEvent(req, board?.workspace_id, "board:updated");
    return res.status(200).json({
      success: true,
      message: "List deleted successfully.",
    });
  } catch (error) {
    console.error("Delete List Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

module.exports = {
  createList,
  getListsByBoard,
  getListById,
  updateList,
  deleteList,
};
