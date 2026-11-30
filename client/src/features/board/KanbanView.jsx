import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  setPriorityFilter,
  setAssigneeFilter,
  setGroupBy,
  setLabelFilter,
  setSearchFilter,
  createListThunk,
} from "./boardSlice";
import { toggleAiDrawer, openNewCardModal, showToast } from "../ui/uiSlice";
import KanbanColumn from "./KanbanColumn";
import Icon from "../../components/common/Icon";

export function KanbanView() {
  const dispatch = useAppDispatch();
  const { columns, cards, sprint, filters, groupBy, activeBoardId } =
    useAppSelector((state) => state.board);
  const { members } = useAppSelector((state) => state.rbac);

  const [isAssigneeMenuOpen, setIsAssigneeMenuOpen] = useState(false);
  const [isPriorityMenuOpen, setIsPriorityMenuOpen] = useState(false);
  const [isLabelMenuOpen, setIsLabelMenuOpen] = useState(false);

  // Apply Search & Filters
  const filteredCards = cards.filter((card) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchKey = card.key.toLowerCase().includes(q);
      const matchTitle = card.title.toLowerCase().includes(q);
      const matchLabel = card.labels?.some((l) => l.toLowerCase().includes(q));
      if (!matchKey && !matchTitle && !matchLabel) return false;
    }
    if (filters.priority !== "All" && card.priority !== filters.priority) {
      return false;
    }
    if (filters.assignee !== "All") {
      if (!card.assigneeIds.includes(filters.assignee)) return false;
    }
    if (filters.label !== "All") {
      if (!card.labels?.includes(filters.label)) return false;
    }
    return true;
  });

  const availableLabels = ["All", "Backend", "Infra", "Auth", "Security", "Rust", "Frontend", "Analytics", "Design System"];

  const handleAddNewColumn = async () => {
    const title = window.prompt("Enter new column name:");
    if (!title || !title.trim() || !activeBoardId) return;

    const res = await dispatch(
      createListThunk({ title: title.trim(), boardId: activeBoardId }),
    );
    if (createListThunk.fulfilled.match(res)) {
      dispatch(
        showToast({ message: `Created column "${title.trim()}"`, type: "success" }),
      );
    } else {
      dispatch(
        showToast({
          message: res.payload || "Failed to create column",
          type: "error",
        }),
      );
    }
  };

  return (
    <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden bg-[#0b1326] select-none">
      {/* Filter & Control Bar */}
      <div className="sticky top-0 z-10 px-4 sm:px-6 py-2.5 bg-[#0b1326]/95 backdrop-blur-md border-y border-[#1e273d] flex-shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left Controls */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            {/* Filter Input */}
            <div className="relative flex items-center bg-[#131b2e] border border-[#20293d] rounded-xl px-3 py-1.5 text-xs text-[#dae2fd] w-48 sm:w-56 focus-within:border-[#6366f1] transition-all">
              <Icon name="filter_alt" size={16} className="text-[#908fa0] mr-2 flex-shrink-0" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => dispatch(setSearchFilter(e.target.value))}
                placeholder="Filter issues..."
                className="bg-transparent w-full text-xs text-white placeholder-[#6b7280] focus:outline-none"
              />
              {filters.search && (
                <button
                  onClick={() => dispatch(setSearchFilter(""))}
                  className="text-[#908fa0] hover:text-white ml-1"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="h-5 w-[1px] bg-[#222d45] hidden sm:block" />

            {/* Assignee Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsAssigneeMenuOpen(!isAssigneeMenuOpen);
                  setIsPriorityMenuOpen(false);
                  setIsLabelMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-[#20293d] hover:border-[#334155] text-[#dae2fd] hover:text-white transition-colors"
              >
                {/* Overlapped SM initials avatar */}
                <div className="flex items-center -space-x-1 mr-0.5">
                  <span className="w-4 h-4 rounded-full bg-[#8b5cf6] text-[8px] font-bold text-white flex items-center justify-center ring-1 ring-[#131b2e]">
                    S
                  </span>
                  <span className="w-4 h-4 rounded-full bg-[#10b981] text-[8px] font-bold text-white flex items-center justify-center ring-1 ring-[#131b2e]">
                    M
                  </span>
                </div>
                <span>
                  Assignee {filters.assignee === "All" ? "(All)" : ""}
                </span>
                <Icon name="keyboard_arrow_down" size={16} className="text-[#908fa0]" />
              </button>

              {isAssigneeMenuOpen && (
                <div className="absolute left-0 top-10 w-48 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={() => {
                      dispatch(setAssigneeFilter("All"));
                      setIsAssigneeMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between ${
                      filters.assignee === "All"
                        ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                        : "text-[#dae2fd] hover:bg-[#171f33]"
                    }`}
                  >
                    <span>Everyone (All)</span>
                    {filters.assignee === "All" && <Icon name="check" size={14} />}
                  </button>
                  {members.map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        dispatch(setAssigneeFilter(u.id));
                        setIsAssigneeMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between ${
                        filters.assignee === u.id
                          ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                          : "text-[#dae2fd] hover:bg-[#171f33]"
                      }`}
                    >
                      <span>{u.name}</span>
                      {filters.assignee === u.id && <Icon name="check" size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Label Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsLabelMenuOpen(!isLabelMenuOpen);
                  setIsAssigneeMenuOpen(false);
                  setIsPriorityMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-[#20293d] hover:border-[#334155] text-[#dae2fd] hover:text-white transition-colors"
              >
                <Icon name="label" size={16} className="text-[#908fa0]" />
                <span>Label</span>
                <Icon name="keyboard_arrow_down" size={16} className="text-[#908fa0]" />
              </button>

              {isLabelMenuOpen && (
                <div className="absolute left-0 top-10 w-40 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                  {availableLabels.map((lbl) => (
                    <button
                      key={lbl}
                      onClick={() => {
                        dispatch(setLabelFilter(lbl));
                        setIsLabelMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between ${
                        filters.label === lbl
                          ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                          : "text-[#dae2fd] hover:bg-[#171f33]"
                      }`}
                    >
                      <span>{lbl}</span>
                      {filters.label === lbl && <Icon name="check" size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Priority Filter Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsPriorityMenuOpen(!isPriorityMenuOpen);
                  setIsAssigneeMenuOpen(false);
                  setIsLabelMenuOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-[#20293d] hover:border-[#334155] text-[#dae2fd] hover:text-white transition-colors"
              >
                <Icon name="flag" size={16} className="text-[#908fa0]" />
                <span>Priority</span>
                <Icon name="keyboard_arrow_down" size={16} className="text-[#908fa0]" />
              </button>

              {isPriorityMenuOpen && (
                <div className="absolute left-0 top-10 w-36 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                  {["All", "Critical", "High", "Medium", "Low"].map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        dispatch(setPriorityFilter(p));
                        setIsPriorityMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between ${
                        filters.priority === p
                          ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                          : "text-[#dae2fd] hover:bg-[#171f33]"
                      }`}
                    >
                      <span>{p}</span>
                      {filters.priority === p && <Icon name="check" size={14} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Due Date Button */}
            <button
              onClick={() =>
                dispatch(showToast({ message: "Due date range filter active", type: "info" }))
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#131b2e] border border-[#20293d] hover:border-[#334155] text-[#dae2fd] hover:text-white transition-colors"
            >
              <Icon name="event" size={16} className="text-[#908fa0]" />
              <span>Due date</span>
            </button>
          </div>

          {/* Right Controls: Group By + New Column */}
          <div className="flex items-center gap-3 text-xs">
            {/* Group By Pill */}
            <div className="flex items-center gap-1.5 text-[#908fa0]">
              <span>Group by</span>
              <div className="flex items-center bg-[#131b2e] border border-[#20293d] rounded-xl p-0.5">
                <button
                  onClick={() => dispatch(setGroupBy("status"))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    groupBy === "status"
                      ? "bg-[#1e293b] text-white shadow-sm"
                      : "text-[#908fa0] hover:text-white"
                  }`}
                >
                  Status
                </button>
                <button
                  onClick={() => dispatch(setGroupBy("priority"))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    groupBy === "priority"
                      ? "bg-[#1e293b] text-white shadow-sm"
                      : "text-[#908fa0] hover:text-white"
                  }`}
                >
                  Priority
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="h-5 w-[1px] bg-[#222d45] hidden sm:block" />

            {/* + New Column Button */}
            <button
              onClick={handleAddNewColumn}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#131b2e] hover:bg-[#1e293b] border border-[#20293d] hover:border-[#334155] text-white text-xs font-semibold shadow-sm transition-all"
            >
              <Icon name="playlist_add" size={16} />
              <span>New Column</span>
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board Columns Horizontal + Vertical Scroll Area */}
      <div className="flex-1 overflow-x-auto overflow-y-auto px-4 sm:px-6 py-5">
        <div className="flex items-start gap-4 sm:gap-5 min-w-max pb-12">
          {columns.map((column) => {
            const columnCards = filteredCards.filter(
              (c) => c.columnId === column.id
            );
            return (
              <KanbanColumn
                key={column.id}
                column={column}
                cards={columnCards}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default KanbanView;
