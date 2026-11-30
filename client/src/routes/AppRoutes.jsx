import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import KanbanView from "../features/board/KanbanView";
import CardTable from "../features/board/CardTable";
import TimelineView from "../features/timeline/TimelineView";
import AiInsightsView from "../features/ai/AiInsightsView";
import AnalyticsView from "../features/analytics/AnalyticsView";
import AutomationView from "../features/automation/AutomationView";
import WorkspaceDashboard from "../features/dashboard/WorkspaceDashboard";
import HistoryView from "../features/board/HistoryView";
import RbacView from "../features/rbac/RbacView";

export const VIEW_PATHS = {
  kanban: "/board",
  table: "/table",
  timeline: "/timeline",
  ai: "/ai",
  analytics: "/analytics",
  automation: "/automation",
  dashboard: "/dashboard",
  history: "/history",
  rbac: "/rbac",
};

export const PATH_TO_VIEW = Object.fromEntries(
  Object.entries(VIEW_PATHS).map(([view, path]) => [path, view]),
);

export function AppRoutes({ activeView }) {
  return (
    <Routes>
      <Route path="/board" element={<KanbanView />} />
      <Route path="/table" element={<CardTable />} />
      <Route path="/timeline" element={<TimelineView />} />
      <Route path="/ai" element={<AiInsightsView />} />
      <Route path="/analytics" element={<AnalyticsView />} />
      <Route path="/automation" element={<AutomationView />} />
      <Route path="/dashboard" element={<WorkspaceDashboard />} />
      <Route path="/history" element={<HistoryView />} />
      <Route path="/rbac" element={<RbacView />} />
      <Route
        path="*"
        element={<Navigate to={VIEW_PATHS[activeView] || "/board"} replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
