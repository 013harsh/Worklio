import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeView: "kanban", // 'kanban' | 'table' | 'timeline' | 'calendar' | 'ai' | 'analytics' | 'automation' | 'dashboard' | 'rbac'
  isSidebarCollapsed: false,
  isMobileMenuOpen: false,
  isAiDrawerOpen: false,
  isNewCardModalOpen: false,
  newCardDefaultColumn: "col-backlog",
  toasts: [],
  selectedWorkspace: "Acme Product Engineering",
  selectedSprint: "Sprint 24: Core Platform Refactor",
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setActiveView: (state, action) => {
      state.activeView = action.payload;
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
