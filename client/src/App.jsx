import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import Sidebar from "./components/navigation/Sidebar";
import TopNavbar from "./components/navigation/TopNavbar";
import KanbanView from "./features/board/KanbanView";
import CardTable from "./features/board/CardTable";
import TimelineView from "./features/timeline/TimelineView";
import CalendarView from "./features/calendar/CalendarView";
import WorkspaceDashboard from "./features/dashboard/WorkspaceDashboard";
import AnalyticsView from "./features/analytics/AnalyticsView";
import AiInsightsView from "./features/ai/AiInsightsView";
import AutomationView from "./features/automation/AutomationView";
import RbacView from "./features/rbac/RbacView";
import CardDetailModal from "./features/cardModal/CardDetailModal";
import NewCardModal from "./features/board/NewCardModal";
import AiDrawer from "./features/ai/AiDrawer";
import ToastContainer from "./components/common/Toast";
import {
  setActiveView,
  toggleMobileMenu,
  openNewCardModal,
  toggleAiDrawer,
} from "./features/ui/uiSlice";
import Icon from "./components/common/Icon";

function App() {
  const dispatch = useAppDispatch();
  const { activeView, isMobileMenuOpen } = useAppSelector((state) => state.ui);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in input or textarea
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.tagName === "SELECT"
      ) {
        return;
      }

      if (e.key === "n" || e.key === "c") {
        e.preventDefault();
        dispatch(openNewCardModal());
      } else if (e.key === "a") {
        e.preventDefault();
        dispatch(toggleAiDrawer());
      } else if (e.key === "1") {
        dispatch(setActiveView("kanban"));
      } else if (e.key === "2") {
        dispatch(setActiveView("table"));
      } else if (e.key === "3") {
        dispatch(setActiveView("timeline"));
      } else if (e.key === "4") {
        dispatch(setActiveView("calendar"));
      } else if (e.key === "5") {
        dispatch(setActiveView("ai"));
      } else if (e.key === "6") {
        dispatch(setActiveView("analytics"));
      } else if (e.key === "7") {
        dispatch(setActiveView("automation"));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch]);

  const mobileNavItems = [
    { id: "kanban", label: "Board", icon: "view_kanban" },
    { id: "table", label: "Table", icon: "table_chart" },
    { id: "timeline", label: "Timeline", icon: "timeline" },
    { id: "calendar", label: "Calendar", icon: "calendar_month" },
    { id: "ai", label: "AI Insights", icon: "auto_awesome" },
    { id: "analytics", label: "Analytics", icon: "monitoring" },
    { id: "automation", label: "Automation", icon: "bolt" },
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "rbac", label: "Team & RBAC", icon: "shield_person" },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b1326] text-[#dae2fd]">
      {/* Desktop & Tablet Sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => dispatch(toggleMobileMenu())}
          />
          <div className="relative w-64 bg-[#060e20] border-r border-[#2d3449] p-4 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#2d3449]">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white">
                    <Icon name="rocket_launch" size={16} />
                  </div>
                  <span className="font-bold text-sm text-white">TaskFlow</span>
                </div>
                <button
                  onClick={() => dispatch(toggleMobileMenu())}
                  className="p-1 text-[#908fa0] hover:text-white"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <nav className="space-y-1">
                {mobileNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => dispatch(setActiveView(item.id))}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      activeView === item.id
                        ? "bg-[#6366f1] text-white shadow-sm font-semibold"
                        : "text-[#908fa0] hover:text-white hover:bg-[#171f33]"
                    }`}
                  >
                    <Icon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Navigation matching user screenshot */}
        <TopNavbar />

        {/* Dynamic View Router */}
        <main className="flex-1 overflow-auto relative">
          {activeView === "kanban" && <KanbanView />}
          {activeView === "table" && <CardTable />}
          {activeView === "timeline" && <TimelineView />}
          {activeView === "calendar" && <CalendarView />}
          {activeView === "ai" && <AiInsightsView />}
          {activeView === "analytics" && <AnalyticsView />}
          {activeView === "automation" && <AutomationView />}
          {activeView === "dashboard" && <WorkspaceDashboard />}
          {activeView === "rbac" && <RbacView />}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <CardDetailModal />
      <NewCardModal />
      <AiDrawer />
      <ToastContainer />
    </div>
  );
}

export default App;
