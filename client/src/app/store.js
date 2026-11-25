import { configureStore } from "@reduxjs/toolkit";
import boardReducer from "../features/board/boardSlice";
import uiReducer from "../features/ui/uiSlice";
import aiReducer from "../features/ai/aiSlice";
import rbacReducer from "../features/rbac/rbacSlice";

export const store = configureStore({
  reducer: {
    board: boardReducer,
    ui: uiReducer,
    ai: aiReducer,
    rbac: rbacReducer,
  },
});
