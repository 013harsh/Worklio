import React, { useState } from "react";
import { useAppSelector } from "../../app/hooks";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";
import { INITIAL_USERS } from "../../data/initialData";

export function TimelineView() {
  const { cards, sprint } = useAppSelector((state) => state.board);
  const [zoomScale, setZoomScale] = useState("Days"); // Days | Weeks | Months

  // Gantt items derived from cards
  const timelineTasks = [
    {
      id: "t-1",
      key: "CORE-384",
      title: "Zero-copy state synchronization engine",
      startDay: 1,
      durationDays: 5,
      assignee: INITIAL_USERS[2], // Elena
      status: "In Progress",
      isCriticalPath: true,
      priority: "Critical",
      slack: "0h",
    },
    {
      id: "t-2",
      key: "CORE-391",
      title: "Low-latency database message bus",
      startDay: 5,
      durationDays: 4,
      assignee: INITIAL_USERS[0], // Alex
      status: "Code Review",
      isCriticalPath: true,
      priority: "Medium",
      slack: "0h",
    },
    {
      id: "t-3",
      key: "CORE-401",
      title: "Client-side optimistic transaction coordinator",
      startDay: 8,
      durationDays: 4,
      assignee: INITIAL_USERS[4], // Liam
      status: "Code Review",
      isCriticalPath: true,
      priority: "Critical",
      slack: "0h",
    },
    {
      id: "t-4",
      key: "CORE-882",
      title: "Migrate PostgreSQL schemas to v16",
      startDay: 3,
      durationDays: 6,
      assignee: INITIAL_USERS[1], // Sarah
      status: "In Progress",
      isCriticalPath: false,
      priority: "Critical",
      slack: "+1.0d",
    },
    {
      id: "t-5",
      key: "CORE-445",
      title: "AWS IAM role boundary & KMS key isolation",
      startDay: 4,
      durationDays: 5,
      assignee: INITIAL_USERS[3], // Marcus
      status: "Blocked",
      isBlocked: true,
      isCriticalPath: false,
      priority: "Critical",
      slack: "Stalled 18h",
    },
    {
      id: "t-6",
      key: "DEPLOY",
      title: "Sprint 24 Production Cluster Release",
      startDay: 12,
      durationDays: 2,
      assignee: INITIAL_USERS[0],
      status: "Planned",
      isCriticalPath: true,
      priority: "Critical",
      slack: "+1.5d buffer",
    },
  ];

  const totalDays = 14;
  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top Banner: Release Target, Progress, Critical Path, Risk Radar (Screen 2) */}
      <div className="px-4 sm:px-6 py-4 border-b border-[#2d3449] bg-[#0e162a]/60 space-y-4">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Release Target */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Sprint 24 Release Target</span>
              <Icon name="verified" size={16} className="text-[#10b981]" />
            </div>
            <div className="text-base font-bold text-white font-sans">
              {sprint.targetDate}
            </div>
            <div className="text-[11px] text-[#10b981] mt-0.5 font-medium">
              12 days left • {sprint.progress}% Completed
            </div>
          </div>

          {/* Critical Path */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Critical Path Route</span>
              <Icon name="route" size={16} className="text-[#6366f1]" />
            </div>
            <div className="text-xs font-mono font-bold text-[#c0c1ff] truncate">
              CORE-384 ➔ 391 ➔ 401 ➔ Deploy
            </div>
            <div className="text-[11px] text-[#f59e0b] mt-0.5">
              Zero slack on 4 tasks • Buffer: +1.5 days
            </div>
          </div>

          {/* Risk Radar */}
          <div className="bg-[#131b2e] border border-[#f43f5e]/30 rounded-xl p-3 bg-gradient-to-br from-[#f43f5e]/10 to-transparent">
            <div className="flex items-center justify-between text-xs text-[#f43f5e] mb-1 font-semibold">
              <span>Risk Radar</span>
              <Icon name="warning" size={16} />
            </div>
            <div className="text-xs font-bold text-white truncate">
              CORE-445 awaiting AWS IAM
            </div>
            <div className="text-[11px] text-[#ffb4ab] mt-0.5">
              Stalled 18h • SecOps clearance hold
            </div>
          </div>

          {/* Burndown Velocity */}
          <div className="bg-[#131b2e] border border-[#2d3449] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
              <span>Burndown Velocity</span>
              <Icon name="speed" size={16} className="text-[#10b981]" />
            </div>
            <div className="text-base font-bold text-white font-sans">
              32 / 48 pts
            </div>
            <div className="text-[11px] text-[#10b981] mt-0.5">
              +14% pace • 16 pts remaining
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
            <div className="col-span-8 grid grid-cols-14 text-center">
              {daysArray.map((day) => (
                <div
                  key={day}
                  className={`text-[11px] ${
                    day === sprint.dayCurrent
                      ? "text-[#c0c1ff] font-bold bg-[#6366f1]/20 rounded"
                      : ""
                  }`}
                >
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
                    {/* Today indicator vertical line */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-[#f59e0b] z-10 opacity-70"
                      style={{
                        left: `${((sprint.dayCurrent - 0.5) / totalDays) * 100}%`,
                      }}
                      title="Today (Sprint Day 6)"
                    />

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
