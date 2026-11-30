import { createSlice } from "@reduxjs/toolkit";

const ACTIVE_VIEW_KEY = "worklio_active_view";
const VALID_VIEWS = [
  "kanban",
  "table",
  "timeline",
  "ai",
  "analytics",
  "automation",
  "dashboard",
  "history",
  "rbac",
];

const PATH_TO_VIEW = {
  "/board": "kanban",
  "/table": "table",
  "/timeline": "timeline",
  "/ai": "ai",
  "/analytics": "analytics",
  "/automation": "automation",
  "/dashboard": "dashboard",
  "/history": "history",
  "/rbac": "rbac",
};

const getInitialView = () => {
  const fromPath = PATH_TO_VIEW[window.location.pathname];
  if (fromPath) return fromPath;
  const saved = localStorage.getItem(ACTIVE_VIEW_KEY);
  return VALID_VIEWS.includes(saved) ? saved : "kanban";
};

const initialState = {
  activeView: getInitialView(),
  isSidebarCollapsed: false,
  isMobileMenuOpen: false,
  isAiDrawerOpen: false,
  isNewCardModalOpen: false,
  newCardDefaultColumn: "",
  toasts: [],
  selectedWorkspace: "",
  selectedSprint: "",
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setActiveView: (state, action) => {
      state.activeView = action.payload;
      localStorage.setItem(ACTIVE_VIEW_KEY, action.payload);
      state.isMobileMenuOpen = false;
    },
    toggleSidebar: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },
    setSidebarCollapsed: (state, action) => {
      state.isSidebarCollapsed = action.payload;
    },
    toggleMobileMenu: (state) => {
      state.isMobileMenuOpen = !state.isMobileMenuOpen;
    },
    toggleAiDrawer: (state) => {
      state.isAiDrawerOpen = !state.isAiDrawerOpen;
    },
    setAiDrawerOpen: (state, action) => {
      state.isAiDrawerOpen = action.payload;
    },
    openNewCardModal: (state, action) => {
      state.newCardDefaultColumn = action.payload || "col-backlog";
      state.isNewCardModalOpen = true;
    },
    closeNewCardModal: (state) => {
      state.isNewCardModalOpen = false;
    },
    setSelectedWorkspace: (state, action) => {
      state.selectedWorkspace = action.payload;
    },
    setSelectedSprint: (state, action) => {
      state.selectedSprint = action.payload;
    },
    showToast: (state, action) => {
      const { message, type = "info" } = action.payload;
      state.toasts.push({
        id: `toast-${Date.now()}-${Math.random()}`,
        message,
        type,
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  setActiveView,
  toggleSidebar,
  setSidebarCollapsed,
  toggleMobileMenu,
  toggleAiDrawer,
  setAiDrawerOpen,
  openNewCardModal,
  closeNewCardModal,
  setSelectedWorkspace,
  setSelectedSprint,
  showToast,
  removeToast,
} = uiSlice.actions;

export default uiSlice.reducer;
