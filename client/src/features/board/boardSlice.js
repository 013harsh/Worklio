import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { boardApi, cardApi, listApi, workspaceApi } from "../../services/api";

const COLUMN_COLORS = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#06b6d4"];

const mapBoardToUi = (board) => ({
  ...board,
  key: board.key || `BRD-${board.id}`,
  isStarred: Boolean(board.isStarred),
});

const mapListToColumn = (list, index = 0) => ({
  id: String(list.id),
  dbId: list.id,
  title: list.title,
  position: list.position,
  board_id: list.board_id,
  color: COLUMN_COLORS[index % COLUMN_COLORS.length],
  wipLimit: null,
});

const mapCardToUi = (card) => ({
  id: String(card.id),
  dbId: card.id,
  key: `WRK-${card.id}`,
  title: card.title,
  description: card.description || "",
  columnId: String(card.list_id),
  position: card.position,
  priority: card.priority || "Medium",
  storyPoints: card.story_points ?? 0,
  assigneeIds: (card.assignee_ids || []).map((id) => String(id)),
  labels: card.labels || [],
  dueWindow: card.due_window || "",
  checklist: [],
  attachments: [],
  comments: [],
  orderIndex: String(card.position ?? card.id),
});

const ACTIVE_WS_KEY = "worklio_active_workspace_id";
const DEFAULT_LIST_TITLES = ["To Do", "In Progress", "Done"];

const ensureDefaultLists = async (boardId) => {
  const { lists = [] } = await listApi.getByBoard(boardId);
  if (lists.length > 0) return lists;

  const created = await Promise.all(
    DEFAULT_LIST_TITLES.map((title, idx) =>
      listApi.create({
        title,
        position: (idx + 1) * 1000,
        board_id: boardId,
      }),
    ),
  );
  return created.map((res) => res.list);
};

export const fetchWorkspaceBoardData = createAsyncThunk(
  "board/fetchWorkspaceBoardData",
  async (preferredWorkspaceId, { rejectWithValue }) => {
    try {
      const storedWsId =
        preferredWorkspaceId ?? localStorage.getItem(ACTIVE_WS_KEY);

      let { workspaces = [] } = await workspaceApi.getAll();

      if (workspaces.length === 0) {
        const createdWs = await workspaceApi.create({
          name: "My Workspace",
          description: "Default Worklio workspace",
        });
        workspaces = [createdWs.workspace];
      }

      const activeWorkspace =
        workspaces.find((w) => String(w.id) === String(storedWsId)) ||
        workspaces[0];

      localStorage.setItem(ACTIVE_WS_KEY, String(activeWorkspace.id));

      let { boards = [] } = await boardApi.getAll(activeWorkspace.id);

      if (boards.length === 0) {
        const createdBoard = await boardApi.create({
          title: `${activeWorkspace.name} Board`,
          workspace_id: activeWorkspace.id,
        });
        boards = [createdBoard.board];
      }

      const activeBoard = boards[0];
      const lists = await ensureDefaultLists(activeBoard.id);

      const cardResponses = await Promise.all(
        lists.map((list) => cardApi.getByList(list.id)),
      );
      const rawCards = cardResponses.flatMap((res) => res.cards || []);
      const { history = [] } = await cardApi.getHistory(activeBoard.id);

      return {
        workspaces,
        activeWorkspace,
        boards: boards.map(mapBoardToUi),
        activeBoard: mapBoardToUi(activeBoard),
        columns: lists.map((l, idx) => mapListToColumn(l, idx)),
        cards: rawCards.map(mapCardToUi),
        history,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const switchWorkspaceThunk = createAsyncThunk(
  "board/switchWorkspace",
  async (workspace, { dispatch }) => {
    localStorage.setItem(ACTIVE_WS_KEY, String(workspace.id));
    await dispatch(fetchWorkspaceBoardData(workspace.id));
    return workspace;
  },
);

export const createWorkspaceThunk = createAsyncThunk(
  "board/createWorkspace",
  async ({ name, description = "" }, { rejectWithValue }) => {
    try {
      const data = await workspaceApi.create({ name, description });
      const workspace = data.workspace;
      localStorage.setItem(ACTIVE_WS_KEY, String(workspace.id));

      const boardRes = await boardApi.create({
        title: `${workspace.name} Board`,
        workspace_id: workspace.id,
      });
      const lists = await ensureDefaultLists(boardRes.board.id);

      return {
        workspace,
        board: mapBoardToUi(boardRes.board),
        columns: lists.map((l, idx) => mapListToColumn(l, idx)),
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const deleteWorkspaceThunk = createAsyncThunk(
  "board/deleteWorkspace",
  async (workspaceId, { getState, dispatch, rejectWithValue }) => {
    try {
      await workspaceApi.remove(workspaceId);
      const { activeWorkspaceId } = getState().board;
      if (String(activeWorkspaceId) === String(workspaceId)) {
        localStorage.removeItem(ACTIVE_WS_KEY);
        await dispatch(fetchWorkspaceBoardData());
      }
      return workspaceId;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const createListThunk = createAsyncThunk(
  "board/createList",
  async ({ title, boardId }, { rejectWithValue }) => {
    try {
      const data = await listApi.create({
        title,
        board_id: Number(boardId),
      });
      return data.list;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const deleteListThunk = createAsyncThunk(
  "board/deleteList",
  async (listId, { rejectWithValue }) => {
    try {
      await listApi.remove(Number(listId));
      return String(listId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const createCardThunk = createAsyncThunk(
  "board/createCard",
  async (
    {
      title,
      description = "",
      columnId,
      priority = "Medium",
      storyPoints = 0,
      dueWindow = "",
      labels = [],
      assigneeIds = [],
    },
    { rejectWithValue },
  ) => {
    try {
      const data = await cardApi.create({
        title,
        description,
        list_id: Number(columnId),
        priority,
        story_points: Number(storyPoints) || 0,
        due_window: dueWindow,
        labels,
        assignee_ids: assigneeIds.map(Number).filter(Number.isInteger),
      });
      return mapCardToUi(data.card);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const updateCardThunk = createAsyncThunk(
  "board/updateCardRemote",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const payload = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if (updates.description !== undefined)
        payload.description = updates.description;
      if (updates.columnId !== undefined)
        payload.list_id = Number(updates.columnId);
      if (updates.position !== undefined)
        payload.position = Number(updates.position);
      if (updates.priority !== undefined) payload.priority = updates.priority;
      if (updates.storyPoints !== undefined)
        payload.story_points = Number(updates.storyPoints) || 0;
      if (updates.dueWindow !== undefined)
        payload.due_window = updates.dueWindow;
      if (updates.labels !== undefined) payload.labels = updates.labels;
      if (updates.assigneeIds !== undefined)
        payload.assignee_ids = updates.assigneeIds
          .map(Number)
          .filter(Number.isInteger);

      if (Object.keys(payload).length > 0 && Number.isInteger(Number(id))) {
        await cardApi.update(Number(id), payload);
      }

      return { id: String(id), updates };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const moveCardThunk = createAsyncThunk(
  "board/moveCardRemote",
  async (
    { cardId, targetColumnId, newIndex },
    { dispatch, rejectWithValue },
  ) => {
    dispatch(moveCard({ cardId, targetColumnId, newIndex }));
    try {
      if (
        Number.isInteger(Number(cardId)) &&
        Number.isInteger(Number(targetColumnId))
      ) {
        await cardApi.update(Number(cardId), {
          list_id: Number(targetColumnId),
        });
      }
      return { cardId, targetColumnId };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const deleteCardThunk = createAsyncThunk(
  "board/deleteCardRemote",
  async (id, { rejectWithValue }) => {
    try {
      if (Number.isInteger(Number(id))) {
        await cardApi.remove(Number(id));
      }
      return String(id);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const completeCardThunk = createAsyncThunk(
  "board/completeCardRemote",
  async (id, { getState, rejectWithValue }) => {
    try {
      const data = await cardApi.complete(Number(id));
      const completedByName = getState().auth.user?.name || "You";
      return {
        id: String(id),
        record: {
          ...data.card,
          completed_by_name: completedByName,
        },
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const initialState = {
  workspaces: [],
  activeWorkspaceId: null,
  boards: [],
  activeBoardId: null,
  sprint: {
    name: "",
    burndownPace: "0 pts/day",
  },
  columns: [],
  cards: [],
  history: [],
  selectedCardId: null,
  isDetailModalOpen: false,
  loading: false,
  error: null,
  filters: {
    search: "",
    priority: "All",
    assignee: "All",
    label: "All",
  },
  groupBy: "status", // 'status' | 'priority' | 'assignee'
  sortBy: "priority", // 'priority' | 'due' | 'key' | 'title'
};

export const boardSlice = createSlice({
  name: "board",
  initialState,
  reducers: {
    setActiveWorkspaceId: (state, action) => {
      state.activeWorkspaceId = action.payload;
    },
    moveCard: (state, action) => {
      const { cardId, targetColumnId, newIndex } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (!card) return;

      card.columnId = targetColumnId;

      const otherCards = state.cards.filter((c) => c.id !== cardId);
      const targetColumnCards = otherCards.filter(
        (c) => c.columnId === targetColumnId,
      );

      const insertIndex = Math.min(
        newIndex ?? targetColumnCards.length,
        targetColumnCards.length,
      );
      targetColumnCards.splice(insertIndex, 0, card);

      const nonColumnCards = otherCards.filter(
        (c) => c.columnId !== targetColumnId,
      );
      state.cards = [...nonColumnCards, ...targetColumnCards];
    },
    updateCard: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.cards.findIndex((c) => c.id === id);
      if (index !== -1) {
        state.cards[index] = { ...state.cards[index], ...updates };
      }
    },
    addCard: (state, action) => {
      const newCard = {
        id: `card-${Date.now()}`,
        key: `CORE-${Math.floor(100 + Math.random() * 900)}`,
        title: action.payload.title || "New Task",
        columnId:
          action.payload.columnId || state.columns[0]?.id || "col-backlog",
        priority: action.payload.priority || "Medium",
        storyPoints: action.payload.storyPoints || 3,
        assigneeIds: action.payload.assigneeIds || ["u1"],
        labels: action.payload.labels || ["General"],
        dueWindow: action.payload.dueWindow || "In 7 days",
        description: action.payload.description || "Task description...",
        checklist: [],
        attachments: [],
        comments: [],
        orderIndex: `z${Date.now()}`,
      };
      state.cards.push(newCard);
    },
    deleteCard: (state, action) => {
      state.cards = state.cards.filter((c) => c.id !== action.payload);
      if (state.selectedCardId === action.payload) {
        state.selectedCardId = null;
        state.isDetailModalOpen = false;
      }
    },
    openCardDetail: (state, action) => {
      state.selectedCardId = action.payload;
      state.isDetailModalOpen = true;
    },
    closeCardDetail: (state) => {
      state.selectedCardId = null;
      state.isDetailModalOpen = false;
    },
    toggleChecklistItem: (state, action) => {
      const { cardId, itemId } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (card && card.checklist) {
        const item = card.checklist.find((i) => i.id === itemId);
        if (item) {
          item.completed = !item.completed;
        }
      }
    },
    addChecklistItem: (state, action) => {
      const { cardId, text } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (card) {
        card.checklist.push({
          id: `ck-${Date.now()}`,
          text,
          completed: false,
        });
      }
    },
    addComment: (state, action) => {
      const { cardId, userId, text } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (card) {
        card.comments.push({
          id: `cmt-${Date.now()}`,
          userId,
          text,
          timestamp: "Just now",
        });
      }
    },
    setSearchFilter: (state, action) => {
      state.filters.search = action.payload;
    },
    setPriorityFilter: (state, action) => {
      state.filters.priority = action.payload;
    },
    setAssigneeFilter: (state, action) => {
      state.filters.assignee = action.payload;
    },
    setLabelFilter: (state, action) => {
      state.filters.label = action.payload;
    },
    setGroupBy: (state, action) => {
      state.groupBy = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    toggleStarBoard: (state, action) => {
      const board = state.boards.find((b) => b.id === action.payload);
      if (board) {
        board.isStarred = !board.isStarred;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkspaceBoardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkspaceBoardData.fulfilled, (state, action) => {
        state.loading = false;
        state.workspaces = action.payload.workspaces;
        state.activeWorkspaceId = action.payload.activeWorkspace?.id ?? null;
        state.boards = action.payload.boards;
        state.activeBoardId = action.payload.activeBoard?.id ?? null;
        state.columns = action.payload.columns;
        state.cards = action.payload.cards;
        state.history = action.payload.history || [];
      })
      .addCase(fetchWorkspaceBoardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createWorkspaceThunk.fulfilled, (state, action) => {
        const { workspace, board, columns } = action.payload;
        state.workspaces.unshift(workspace);
        state.activeWorkspaceId = workspace.id;
        state.boards = [board];
        state.activeBoardId = board.id;
        state.columns = columns;
        state.cards = [];
      })
      .addCase(deleteWorkspaceThunk.fulfilled, (state, action) => {
        state.workspaces = state.workspaces.filter(
          (w) => w.id !== action.payload,
        );
      })
      .addCase(createListThunk.fulfilled, (state, action) => {
        state.columns.push(
          mapListToColumn(action.payload, state.columns.length),
        );
      })
      .addCase(deleteListThunk.fulfilled, (state, action) => {
        state.columns = state.columns.filter((c) => c.id !== action.payload);
        state.cards = state.cards.filter((c) => c.columnId !== action.payload);
      })
      .addCase(createCardThunk.fulfilled, (state, action) => {
        state.cards.push(action.payload);
      })
      .addCase(updateCardThunk.fulfilled, (state, action) => {
        const { id, updates } = action.payload;
        const index = state.cards.findIndex((c) => c.id === id);
        if (index !== -1) {
          state.cards[index] = { ...state.cards[index], ...updates };
        }
      })
      .addCase(deleteCardThunk.fulfilled, (state, action) => {
        state.cards = state.cards.filter((c) => c.id !== action.payload);
        if (state.selectedCardId === action.payload) {
          state.selectedCardId = null;
          state.isDetailModalOpen = false;
        }
      })
      .addCase(completeCardThunk.fulfilled, (state, action) => {
        state.cards = state.cards.filter((c) => c.id !== action.payload.id);
        state.history.unshift(action.payload.record);
        if (state.selectedCardId === action.payload.id) {
          state.selectedCardId = null;
          state.isDetailModalOpen = false;
        }
      });
  },
});

export const {
  setActiveWorkspaceId,
  moveCard,
  updateCard,
  addCard,
  deleteCard,
  openCardDetail,
  closeCardDetail,
  toggleChecklistItem,
  addChecklistItem,
  addComment,
  setSearchFilter,
  setPriorityFilter,
  setAssigneeFilter,
  setLabelFilter,
  setGroupBy,
  setSortBy,
  toggleStarBoard,
} = boardSlice.actions;

export default boardSlice.reducer;
