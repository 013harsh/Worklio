import React, { useState } from "react";
import { useAppSelector } from "../../app/hooks";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function TimelineView() {
  const { cards, columns, history, workspaces, activeWorkspaceId } =
    useAppSelector((state) => state.board);
  const { members } = useAppSelector((state) => state.rbac);
  const [zoomScale, setZoomScale] = useState("Days"); // Days | Weeks | Months

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const workspaceName = activeWorkspace?.name || "Workspace";

  const doneColumnIds = columns
    .filter((c) => /done|complete/i.test(c.title))
    .map((c) => c.id);
  const activeDoneCards = cards.filter((c) =>
    doneColumnIds.includes(c.columnId),
  );
  const completedCardsCount = activeDoneCards.length + history.length;
  const totalCardsCount = cards.length + history.length;
  const completionPercent =
    totalCardsCount > 0
      ? Math.round((completedCardsCount / totalCardsCount) * 100)
      : 0;

  const criticalCards = cards.filter((c) => c.priority === "Critical");
  const dueCards = cards
    .filter((c) => c.dueWindow)
    .sort((a, b) => a.dueWindow.localeCompare(b.dueWindow));

  const totalPoints =
    cards.reduce((sum, c) => sum + (Number(c.storyPoints) || 0), 0) +
    history.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0);
  const completedPoints =
    activeDoneCards.reduce((sum, c) => sum + (Number(c.storyPoints) || 0), 0) +
    history.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0);
  const remainingPoints = Math.max(totalPoints - completedPoints, 0);

  // Gantt items derived from real cards (empty when no cards exist)
  const timelineTasks = cards.map((card, idx) => {
    const col = columns.find((c) => c.id === card.columnId);
    const assignee = members.find((u) =>
      card.assigneeIds?.includes(String(u.user_id ?? u.id)),
    );
    return {
      id: card.id,
      key: card.key,
      title: card.title,
      startDay: (idx % 10) + 1,
      durationDays: 3,
      assignee,
      status: col?.title || "To Do",
      isCriticalPath: card.priority === "Critical",
      priority: card.priority || "Medium",
      slack: card.dueWindow || "No due date",
    };
  });

  const totalDays = 14;
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top Banner: Live Workspace Timeline Metrics */}
      <div className="px-4 sm:px-6 py-4 border-b border-[#2d3449] bg-[#0e162a]/60 space-y-4">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Workspace Progress */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Workspace Progress</span>
              <Icon name="verified" size={16} className="text-[#10b981]" />
            </div>
            <div className="text-base font-bold text-white font-sans truncate">
              {workspaceName}
            </div>
            <div className="text-[11px] text-[#10b981] mt-0.5 font-medium">
              {completedCardsCount} / {totalCardsCount} cards • {completionPercent}% Completed
            </div>
          </div>

          {/* Critical Priority */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Critical Tasks</span>
              <Icon name="route" size={16} className="text-[#6366f1]" />
            </div>
            <div className="text-xs font-mono font-bold text-[#c0c1ff] truncate">
              {criticalCards.length > 0
                ? criticalCards.map((c) => c.key).join(" • ")
                : "None"}
            </div>
            <div className="text-[11px] text-[#f59e0b] mt-0.5">
              {criticalCards.length} critical{" "}
              {criticalCards.length === 1 ? "card" : "cards"} active
            </div>
          </div>

          {/* Next Due */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Next Due Date</span>
              <Icon name="event" size={16} className="text-[#0ea5e9]" />
            </div>
            <div className="text-xs font-bold text-white truncate">
              {dueCards[0]
                ? `${dueCards[0].key}: ${dueCards[0].title}`
                : "No due dates set"}
            </div>
            <div className="text-[11px] text-[#908fa0] mt-0.5">
              {dueCards[0] ? `Due ${dueCards[0].dueWindow}` : "Set a date in Card Detail"}
            </div>
          </div>

          {/* Story Points */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Story Points</span>
              <Icon name="speed" size={16} className="text-[#10b981]" />
            </div>
            <div className="text-base font-bold text-white font-sans">
              {completedPoints} / {totalPoints} pts
            </div>
            <div className="text-[11px] text-[#10b981] mt-0.5">
              {remainingPoints} pts remaining
            </div>
          </div>
        </div>

        {/* Gantt Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#908fa0]">Scale:</span>
            {["Days", "Weeks", "Months"].map((scale) => (
              <button
                key={scale}
                onClick={() => setZoomScale(scale)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  zoomScale === scale
                    ? "bg-[#6366f1] text-white"
                    : "bg-[#171f33] text-[#908fa0] hover:text-white"
                }`}
              >
                {scale}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 text-[#dae2fd]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#6366f1]" />
              Critical Path (Zero Slack)
            </span>
            <span className="flex items-center gap-1.5 text-[#dae2fd] ml-3">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#f43f5e]" />
              Blocked Dependency
            </span>
          </div>
        </div>
      </div>

      {/* Gantt Chart Grid Area */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="min-w-[800px] bg-[#131b2e] border border-[#2d3449] rounded-2xl overflow-hidden shadow-card">
          {/* Days Header */}
          <div className="grid grid-cols-12 border-b border-[#2d3449] bg-[#171f33] text-xs text-[#908fa0] py-2.5 px-4 font-mono">
            <div className="col-span-4 font-sans font-semibold text-white">
              Task Key & Dependency Sequence
            </div>
            <div
              className="col-span-8 grid text-center"
              style={{ gridTemplateColumns: `repeat(${totalDays}, minmax(0, 1fr))` }}
            >
              {daysArray.map((day) => (
                <div key={day} className="text-[11px]">
                  D{day}
                </div>
              ))}
            </div>
          </div>

          {/* Gantt Rows */}
          <div className="divide-y divide-[#2d3449]/50">
            {timelineTasks.map((task) => {
              const startOffset = ((task.startDay - 1) / totalDays) * 100;
              const barWidth = (task.durationDays / totalDays) * 100;

              return (
                <div
                  key={task.id}
                  className="grid grid-cols-12 items-center px-4 py-3 hover:bg-[#1e293b]/50 transition-colors text-xs"
                >
                  {/* Left Label */}
                  <div className="col-span-4 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#c0c1ff]">
                        {task.key}
                      </span>
                      <span className="font-medium text-white truncate">
                        {task.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-[#908fa0]">
                      <span>{task.assignee?.name}</span>
                      <span>•</span>
                      <span className={task.isCriticalPath ? "text-[#f59e0b]" : ""}>
                        {task.slack}
                      </span>
                    </div>
                  </div>

                  {/* Right Timeline Bar */}
                  <div className="col-span-8 relative h-7 bg-[#0b1326]/50 rounded-lg overflow-hidden flex items-center px-1">
                    {/* Task Bar */}
                    <div
                      className={`absolute h-5 rounded-md flex items-center justify-between px-2 text-[10px] font-medium text-white shadow-sm transition-all ${
                        task.isBlocked
                          ? "bg-[#f43f5e] border border-[#ffb4ab]"
                          : task.isCriticalPath
                          ? "bg-[#6366f1] border border-[#c0c1ff]/50"
                          : "bg-[#253147] border border-[#334155] text-[#dae2fd]"
                      }`}
                      style={{
                        left: `${startOffset}%`,
                        width: `${barWidth}%`,
                      }}
                    >
                      <span className="truncate">{task.key}</span>
                      <span className="text-[9px] opacity-80">{task.durationDays}d</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TimelineView;
