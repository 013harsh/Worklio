import React, { useState, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  setActiveView,
  toggleMobileMenu,
  toggleAiDrawer,
  openNewCardModal,
  setSelectedWorkspace,
  setSelectedSprint,
  showToast,
} from "../../features/ui/uiSlice";
import { setSearchFilter } from "../../features/board/boardSlice";
import Icon from "../common/Icon";
import { INITIAL_USERS } from "../../data/initialData";

export function TopNavbar() {
  const dispatch = useAppDispatch();
  const searchInputRef = useRef(null);
  const { activeView, selectedWorkspace, selectedSprint } = useAppSelector(
    (state) => state.ui
  );
  const { filters } = useAppSelector((state) => state.board);

  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isSprintMenuOpen, setIsSprintMenuOpen] = useState(false);

  const workspaces = [
    "Acme Product Engineering",
    "Acme Core Platform",
    "Acme Mobile Systems",
    "Acme Infrastructure Guild",
  ];

  const sprints = [
    "Sprint 24: Core Platform Refactor",
    "Sprint 23: Low-Latency Bus Rollout",
    "Sprint 25: GraphQL Federation (Planning)",
  ];

  const tabs = [
    { id: "kanban", label: "Board" },
    { id: "table", label: "Table" },
    { id: "timeline", label: "Timeline" },
    { id: "calendar", label: "Calendar" },
    { id: "ai", label: "AI Insights" },
    { id: "analytics", label: "Analytics" },
    { id: "automation", label: "Automation" },
  ];

  const currentUser = INITIAL_USERS[0];

  return (
    <header className="border-b border-[#20293d] bg-[#0b1326] sticky top-0 z-20 select-none">
      {/* Top Main Bar */}
      <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Workspace & Sprint Dropdowns */}
        <div className="flex items-center gap-2 sm:gap-3 text-sm">
          {/* Mobile hamburger */}
          <button
            onClick={() => dispatch(toggleMobileMenu())}
            className="md:hidden p-1.5 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#171f33]"
          >
            <Icon name="menu" size={20} />
          </button>

          {/* Workspace Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen);
                setIsSprintMenuOpen(false);
              }}
              className="flex items-center gap-1.5 font-semibold text-white hover:text-[#c0c1ff] transition-colors py-1"
            >
              <span className="truncate max-w-[150px] sm:max-w-none">
                {selectedWorkspace}
              </span>
              <Icon name="keyboard_arrow_down" size={18} className="text-[#908fa0]" />
            </button>

            {isWorkspaceMenuOpen && (
              <div className="absolute left-0 top-9 w-60 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-[#908fa0] uppercase tracking-wider">
                  Select Workspace
                </div>
                {workspaces.map((ws) => (
                  <button
                    key={ws}
                    onClick={() => {
                      dispatch(setSelectedWorkspace(ws));
                      dispatch(showToast({ message: `Switched to ${ws}`, type: "info" }));
                      setIsWorkspaceMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center justify-between ${
                      selectedWorkspace === ws
                        ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                        : "text-[#dae2fd] hover:bg-[#171f33]"
                    }`}
                  >
                    <span>{ws}</span>
                    {selectedWorkspace === ws && (
                      <Icon name="check" size={16} className="text-[#6366f1]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="text-[#464554] font-light">/</span>

          {/* Sprint Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setIsSprintMenuOpen(!isSprintMenuOpen);
                setIsWorkspaceMenuOpen(false);
              }}
              className="flex items-center gap-1.5 font-semibold text-white hover:text-[#c0c1ff] transition-colors py-1"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] flex-shrink-0 animate-pulse" />
              <span className="truncate max-w-[170px] sm:max-w-none">
                {selectedSprint}
              </span>
              <Icon name="keyboard_arrow_down" size={18} className="text-[#908fa0]" />
            </button>

            {isSprintMenuOpen && (
              <div className="absolute left-0 top-9 w-72 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-[#908fa0] uppercase tracking-wider">
                  Switch Active Sprint
                </div>
                {sprints.map((sp) => (
                  <button
                    key={sp}
                    onClick={() => {
                      dispatch(setSelectedSprint(sp));
                      dispatch(showToast({ message: `Active sprint: ${sp}`, type: "info" }));
                      setIsSprintMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center justify-between ${
                      selectedSprint === sp
                        ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                        : "text-[#dae2fd] hover:bg-[#171f33]"
                    }`}
                  >
                    <span className="truncate">{sp}</span>
                    {selectedSprint === sp && (
                      <Icon name="check" size={16} className="text-[#6366f1]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Icon
              name="search"
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#908fa0]"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={filters.search}
              onChange={(e) => dispatch(setSearchFilter(e.target.value))}
              placeholder="Search issues, tasks, or cycles..."
              className="w-full bg-[#131b2e] border border-[#20293d] rounded-xl pl-9 pr-14 py-2 text-xs text-[#dae2fd] placeholder-[#6b7280] focus:outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1]/50 transition-all"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] text-[#908fa0] bg-[#1e293b] px-1.5 py-0.5 rounded border border-[#334155] font-mono select-none">
              <span>⌘</span>
              <span>K</span>
            </div>
          </div>
        </div>

        {/* Right: AI Summary Button, Notification Bell, User Avatar */}
        <div className="flex items-center gap-3">
          {/* AI Summary Button */}
          <button
            onClick={() => dispatch(toggleAiDrawer())}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#8083ff]/20 hover:bg-[#8083ff]/30 border border-[#8083ff]/40 text-[#c0c1ff] text-xs font-semibold shadow-sm transition-all active:scale-[0.98]"
          >
            <Icon name="auto_awesome" size={15} className="text-[#c0c1ff]" />
            <span>AI Summary</span>
          </button>

          {/* Notification Bell */}
          <button
            onClick={() =>
              dispatch(showToast({ message: "No new notifications", type: "info" }))
            }
            className="relative p-2 rounded-xl text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          >
            <Icon name="notifications" size={19} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-white ring-2 ring-[#0b1326]" />
          </button>

          {/* User Profile Avatar */}
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-[#20293d] cursor-pointer hover:ring-[#6366f1] transition-all"
              title={`${currentUser.name} (${currentUser.role})`}
            />
          </div>
        </div>
      </div>

      {/* Secondary Bar: Tabs (Left) and Actions (Right) */}
      <div className="h-12 px-4 sm:px-6 flex items-center justify-between border-t border-[#1e273d] bg-[#0c1428]">
        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar h-full">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => dispatch(setActiveView(tab.id))}
                className={`relative h-full px-3 sm:px-4 text-xs font-medium transition-colors flex items-center whitespace-nowrap ${
                  isActive
                    ? "text-white font-semibold"
                    : "text-[#908fa0] hover:text-[#dae2fd]"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c0c1ff] rounded-t-full shadow-[0_0_8px_rgba(192,193,255,0.6)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Filter, Sort, + New Issue */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            onClick={() =>
              dispatch(showToast({ message: "Filters drawer toggled", type: "info" }))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          >
            <Icon name="tune" size={16} />
            <span className="hidden sm:inline">Filter</span>
          </button>

          <button
            onClick={() =>
              dispatch(showToast({ message: "Sort menu toggled", type: "info" }))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          >
            <Icon name="sort" size={16} />
            <span className="hidden sm:inline">Sort</span>
          </button>

          <button
            onClick={() => dispatch(openNewCardModal())}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#c0c1ff] hover:bg-[#d5d5ff] text-[#0d0096] text-xs font-bold shadow-sm transition-all active:scale-[0.98]"
          >
            <Icon name="add" size={16} className="font-bold" />
            <span>New Issue</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default TopNavbar;
