import { createSlice } from "@reduxjs/toolkit";
import {
  INITIAL_CARDS,
  INITIAL_COLUMNS,
  INITIAL_SPRINT,
} from "../../data/initialData";

const initialState = {
  boards: [],
  activeBoardId: "b-1",
  sprint: INITIAL_SPRINT,
  columns: INITIAL_COLUMNS,
  cards: INITIAL_CARDS,
  selectedCardId: null,
  isDetailModalOpen: false,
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
    moveCard: (state, action) => {
      const { cardId, targetColumnId, newIndex } = action.payload;
      const card = state.cards.find((c) => c.id === cardId);
      if (!card) return;

      card.columnId = targetColumnId;

      // Reorder cards in state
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
        columnId: action.payload.columnId || "col-backlog",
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
});

export const {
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
