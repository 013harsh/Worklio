import React from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  setActiveView,
  toggleSidebar,
  toggleAiDrawer,
} from "../../features/ui/uiSlice";
import { toggleStarBoard } from "../../features/board/boardSlice";
import Icon from "../common/Icon";
import Avatar from "../common/Avatar";

export function Sidebar() {
  const dispatch = useAppDispatch();
  const { activeView, isSidebarCollapsed } = useAppSelector(
    (state) => state.ui,
  );
  const { boards } = useAppSelector((state) => state.board);
  const { user: authUser } = useAppSelector((state) => state.auth);
  const currentUser = authUser
    ? {
        ...authUser,
        initials: (authUser.name || "U")
          .split(" ")
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        color: "#6366f1",
      }
    : { name: "User", role: "member", initials: "U", color: "#6366f1" };

  const mainNavItems = [
    { id: "dashboard", label: "Workspace Boards", icon: "view_kanban" },
    { id: "kanban", label: "Active Kanban", icon: "dashboard" },
    { id: "table", label: "Spreadsheet Table", icon: "table_chart" },
    { id: "timeline", label: "Timeline & Gantt", icon: "timeline" },
    { id: "analytics", label: "Velocity & Metrics", icon: "monitoring" },
  ];

  return (
    <aside
      className={`relative flex flex-col bg-[#060e20] border-r border-[#2d3449] transition-all duration-200 select-none z-30 ${
        isSidebarCollapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-14 px-3.5 border-b border-[#2d3449]">
        <div className="flex items-center gap-2.5 overflow-hidden">
          {isSidebarCollapsed ? (
            <img
              src="/worklio-icon.png"
              alt="Worklio"
              className="object-contain w-8 h-8"
            />
          ) : (
            <div className="flex items-center py-1">
              <img
                src="/worklio-logo-darkmode.png"
                alt="Worklio"
                className="h-7 w-auto object-contain max-w-[145px]"
              />
            </div>
          )}
        </div>
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="p-1 rounded-md text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icon
            name={isSidebarCollapsed ? "chevron_right" : "chevron_left"}
            size={18}
          />
        </button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 px-2 py-3 space-y-6 overflow-y-auto">
        <div>
          {!isSidebarCollapsed && (
            <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider text-[#908fa0] uppercase">
              Views
            </div>
          )}
          <nav className="space-y-1">
            {mainNavItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => dispatch(setActiveView(item.id))}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#6366f1]/15 text-[#c0c1ff] border border-[#6366f1]/30 font-semibold"
                      : "text-[#908fa0] hover:text-white hover:bg-[#171f33]"
                  }`}
                  title={isSidebarCollapsed ? item.label : undefined}
                >
                  <Icon
                    name={item.icon}
                    size={18}
                    className={isActive ? "text-[#c0c1ff]" : "text-[#908fa0]"}
                  />
                  {!isSidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Pinned Boards */}
        {!isSidebarCollapsed && (
          <div>
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-[10px] font-semibold tracking-wider text-[#908fa0] uppercase">
                Starred Boards
              </span>
              <span className="text-[10px] bg-[#171f33] text-[#908fa0] px-1.5 py-0.2 rounded font-mono">
                {boards.filter((b) => b.isStarred).length}
              </span>
            </div>
            <div className="space-y-1">
              {boards.map((b) => (
                <div
                  key={b.id}
                  onClick={() => dispatch(setActiveView("kanban"))}
                  className="group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-[#908fa0] hover:text-white hover:bg-[#171f33] cursor-pointer"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-5 h-5 rounded bg-[#1e293b] border border-[#334155] text-[10px] font-mono text-[#c0c1ff] flex items-center justify-center font-bold">
                      {(b.key || b.title || "B").substring(0, 2).toUpperCase()}
                    </span>
                    <span className="truncate">{b.title}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch(toggleStarBoard(b.id));
                    }}
                    className={`opacity-0 group-hover:opacity-100 p-0.5 hover:text-[#f59e0b] ${
                      b.isStarred
                        ? "!opacity-100 text-[#f59e0b]"
                        : "text-[#908fa0]"
                    }`}
                  >
                    <Icon
                      name={b.isStarred ? "star" : "star_outline"}
                      size={14}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI & Administration */}
        <div>
          {!isSidebarCollapsed && (
            <div className="px-2 mb-1.5 text-[10px] font-semibold tracking-wider text-[#908fa0] uppercase">
              Intelligence & Governance
            </div>
          )}
          <nav className="space-y-1">
            <button
              onClick={() => dispatch(setActiveView("ai"))}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === "ai"
                  ? "bg-gradient-to-r from-[#6366f1]/20 to-[#8b5cf6]/20 text-[#c0c1ff] border border-[#8b5cf6]/40 font-semibold"
                  : "text-[#908fa0] hover:text-white hover:bg-[#171f33]"
              }`}
              title={
                isSidebarCollapsed ? "AI Board Summary & Insights" : undefined
              }
            >
              <Icon name="auto_awesome" size={18} className="text-[#8b5cf6]" />
              {!isSidebarCollapsed && (
                <span className="truncate">AI Intelligence Hub</span>
              )}
            </button>
            <button
              onClick={() => dispatch(setActiveView("rbac"))}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                activeView === "rbac"
                  ? "bg-[#6366f1]/15 text-[#c0c1ff] border border-[#6366f1]/30 font-semibold"
                  : "text-[#908fa0] hover:text-white hover:bg-[#171f33]"
              }`}
              title={isSidebarCollapsed ? "Team & RBAC Settings" : undefined}
            >
              <Icon name="shield_person" size={18} />
              {!isSidebarCollapsed && (
                <span className="truncate">Team & RBAC</span>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* User Footer Profile */}
      <div className="p-2 border-t border-[#2d3449] bg-[#060e20]">
        <div
          className={`flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-[#171f33] cursor-pointer transition-colors ${
            isSidebarCollapsed ? "justify-center" : ""
          }`}
          onClick={() => dispatch(setActiveView("rbac"))}
        >
          <Avatar user={currentUser} size="sm" showStatus={true} />
          {!isSidebarCollapsed && (
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-xs font-semibold text-white truncate">
                {currentUser.name}
              </span>
              <span className="text-[10px] text-[#908fa0] truncate">
                {currentUser.role}
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
