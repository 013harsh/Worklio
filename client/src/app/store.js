import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import boardReducer from "../features/board/boardSlice";
import uiReducer from "../features/ui/uiSlice";
import aiReducer from "../features/ai/aiSlice";
import rbacReducer from "../features/rbac/rbacSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    board: boardReducer,
    ui: uiReducer,
    ai: aiReducer,
    rbac: rbacReducer,
  },
});
