const CardModel = require("../model/cardmodel");
const ListModel = require("../model/listModel");
const BoardModel = require("../model/boardmodel");
const WorkspaceModel = require("../model/workspaceModel");
const { emitWorkspaceEvent } = require("../socket/socket");

const emitCardWorkspaceUpdate = async (req, listId) => {
  const list = await ListModel.findById(listId);
  if (!list) return;
  const board = await BoardModel.findById(list.board_id);
  emitWorkspaceEvent(req, board?.workspace_id, "board:updated");
};

const parseId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const verifyListOwnership = async (listId, userId, res) => {
  const parsedListId = parseId(listId);
  if (!parsedListId) {
    res.status(400).json({
      success: false,
      message: "Invalid list_id.",
    });
    return null;
  }

  const list = await ListModel.findById(parsedListId);
  if (!list) {
    res.status(404).json({
      success: false,
      message: "List not found.",
    });
    return null;
  }

  const board = await BoardModel.findById(list.board_id);
  const hasAccess =
    board &&
    (board.owner_id === userId ||
      (board.workspace_id &&
        (await WorkspaceModel.hasAccess(board.workspace_id, userId))));

  if (!hasAccess) {
    res.status(403).json({
      success: false,
      message: "You do not have permission to access this list.",
    });
    return null;
  }

  return list;
};

const getOwnedCardOrFail = async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({
      success: false,
      message: "Invalid card ID.",
    });
    return null;
  }

  const card = await CardModel.findById(id);
  if (!card) {
    res.status(404).json({
      success: false,
      message: "Card not found.",
    });
    return null;
  }

  const list = await verifyListOwnership(card.list_id, req.user.id, res);
  if (!list) return null;

  return card;
};

// POST /api/cards
const createCard = async (req, res) => {
  try {
    const {
      title,
      description,
      position,
      list_id,
      priority,
      story_points,
      due_window,
      labels,
      assignee_ids,
    } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Card title is required.",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Card description must be a string.",
      });
    }

    const list = await verifyListOwnership(list_id, req.user.id, res);
    if (!list) return;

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
      const existingCards = await CardModel.findByList(list.id);
      resolvedPosition = (existingCards.length + 1) * 1000;
    }

    const card = await CardModel.create({
      title,
      description: description ?? "",
      position: resolvedPosition,
      list_id: list.id,
      priority: priority ?? "Medium",
      story_points: story_points ?? 0,
      due_window: due_window ?? "",
      labels: labels ?? [],
      assignee_ids: assignee_ids ?? [],
    });

    await emitCardWorkspaceUpdate(req, list.id);

    return res.status(201).json({
      success: true,
      message: "Card created successfully.",
      card,
    });
  } catch (error) {
    console.error("Create Card Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/cards?list_id=1  OR  GET /api/cards/list/:listId
const getCardsByList = async (req, res) => {
  try {
    const rawListId = req.params.listId ?? req.query.list_id;
    const list = await verifyListOwnership(rawListId, req.user.id, res);
    if (!list) return;

    const cards = await CardModel.findByList(list.id);
    return res.status(200).json({
      success: true,
      cards,
    });
  } catch (error) {
    console.error("Get Cards Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/cards/:id
const getCardById = async (req, res) => {
  try {
    const card = await getOwnedCardOrFail(req, res);
    if (!card) return;

    return res.status(200).json({
      success: true,
      card,
    });
  } catch (error) {
    console.error("Get Card Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// PUT /api/cards/:id
const updateCard = async (req, res) => {
  try {
    const existing = await getOwnedCardOrFail(req, res);
    if (!existing) return;

    const {
      title,
      description,
      position,
      list_id,
      priority,
      story_points,
      due_window,
      labels,
      assignee_ids,
    } = req.body;

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Card title cannot be empty.",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Card description must be a string.",
      });
    }

    if (position !== undefined && !Number.isFinite(Number(position))) {
      return res.status(400).json({
        success: false,
        message: "position must be a valid number.",
      });
    }

    if (list_id !== undefined) {
      const targetList = await verifyListOwnership(list_id, req.user.id, res);
      if (!targetList) return;
    }

    const card = await CardModel.update(existing.id, {
      title,
      description,
      position,
      list_id,
      priority,
      story_points,
      due_window,
      labels,
      assignee_ids,
    });

    await emitCardWorkspaceUpdate(req, card.list_id);

    return res.status(200).json({
      success: true,
      message: "Card updated successfully.",
      card,
    });
  } catch (error) {
    console.error("Update Card Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// DELETE /api/cards/:id
const deleteCard = async (req, res) => {
  try {
    const existing = await getOwnedCardOrFail(req, res);
    if (!existing) return;

    await CardModel.remove(existing.id);
    await emitCardWorkspaceUpdate(req, existing.list_id);
    return res.status(200).json({
      success: true,
      message: "Card deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Card Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// POST /api/cards/:id/complete
const completeCard = async (req, res) => {
  try {
    const existing = await getOwnedCardOrFail(req, res);
    if (!existing) return;

    const card = await CardModel.markCompleted(existing.id, req.user.id);
    await emitCardWorkspaceUpdate(req, existing.list_id);
    return res.status(200).json({
      success: true,
      message: "Card marked as completed and moved to history.",
      card,
    });
  } catch (error) {
    console.error("Complete Card Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

// GET /api/cards/history?board_id=1
const getCompletedHistory = async (req, res) => {
  try {
    const boardId = parseId(req.query.board_id);
    if (!boardId) {
      return res.status(400).json({
        success: false,
        message: "Valid board_id is required.",
      });
    }

    const board = await BoardModel.findById(boardId);
    const hasAccess =
      board &&
      (board.owner_id === req.user.id ||
        (board.workspace_id &&
          (await WorkspaceModel.hasAccess(board.workspace_id, req.user.id))));

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this board history.",
      });
    }

    const history = await CardModel.findCompletedByBoard(board.id);
    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Get History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong.",
    });
  }
};

module.exports = {
  createCard,
  getCardsByList,
  getCardById,
  updateCard,
  completeCard,
  getCompletedHistory,
  deleteCard,
};
