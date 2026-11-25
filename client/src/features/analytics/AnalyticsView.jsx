import React from "react";
import { useAppSelector } from "../../app/hooks";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function AnalyticsView() {
  const { sprint } = useAppSelector((state) => state.board);

  // CFD stages data points
  const cfdStages = [
    { name: "Done", count: 8, color: "#10b981", percent: "31%" },
    { name: "Code Review", count: 4, color: "#f59e0b", percent: "15%" },
    { name: "In Progress", count: 3, color: "#6366f1", percent: "12%" },
    { name: "Sprint Ready", count: 5, color: "#0ea5e9", percent: "19%" },
    { name: "Backlog", count: 6, color: "#908fa0", percent: "23%" },
  ];

  // Stage Latency
  const stageLatencies = [
    { stage: "Backlog ➔ Ready", time: "1.2 days", delta: "-8%" },
    { stage: "Ready ➔ In Progress", time: "0.8 days", delta: "-12%" },
    { stage: "In Progress ➔ Review", time: "2.1 days", delta: "-24%" },
    { stage: "Review ➔ Production", time: "0.9 days", delta: "-15%" },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      {/* Header (Screen 7) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2d3449] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Active Cycle</span>
            <span>•</span>
            <span>Day 9 of 14 (64% Elapsed)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans mt-1">
            Sprint 24 Velocity & System Diagnostics
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" icon="download">
            CSV Export
          </Button>
          <Button variant="primary" size="sm" icon="share">
            Export Report
          </Button>
        </div>
      </div>

      {/* Top 3 Diagnostic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Completed Velocity */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Completed Velocity</span>
            <Icon name="speed" size={18} className="text-[#10b981]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              64
            </span>
            <span className="text-sm font-mono text-[#908fa0]">/ 92 pts</span>
          </div>
          <div className="text-xs text-[#10b981] font-semibold mt-2 flex items-center gap-1">
            <Icon name="trending_up" size={16} />
            <span>+12.4% vs Sprint 23 (28 pts remaining)</span>
          </div>
        </div>

        {/* Avg Cycle Time */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Avg Cycle Time (Lead Latency)</span>
            <Icon name="schedule" size={18} className="text-[#6366f1]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              2.4
            </span>
            <span className="text-sm text-[#908fa0]">days</span>
          </div>
          <div className="text-xs text-[#10b981] font-semibold mt-2 flex items-center gap-1">
            <Icon name="south_east" size={16} />
            <span>-18% latency • P95: 4.1 days</span>
          </div>
        </div>

        {/* CFD Health */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Cumulative Flow Health</span>
            <Icon name="waves" size={18} className="text-[#0ea5e9]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              88%
            </span>
            <span className="text-sm text-[#10b981]">On Track</span>
          </div>
          <div className="text-xs text-[#dae2fd] mt-2">
            WIP limits adhered across lanes • 0 bottlenecks
          </div>
        </div>
      </div>

      {/* Cumulative Flow & Burndown Trajectory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Flow Distribution */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans">
              Cumulative Flow Distribution (CFD)
            </h3>
            <span className="text-xs text-[#908fa0]">26 Active Cards</span>
          </div>

          {/* Stacked Bar visualization */}
          <div className="w-full h-8 rounded-xl overflow-hidden flex bg-[#0b1326] p-1 border border-[#2d3449]">
            {cfdStages.map((stage) => (
              <div
                key={stage.name}
                className="h-full rounded-sm transition-all"
                style={{
                  width: stage.percent,
                  backgroundColor: stage.color,
                }}
                title={`${stage.name}: ${stage.count} cards (${stage.percent})`}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
            {cfdStages.map((stage) => (
              <div key={stage.name} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: stage.color }}
                />
                <span className="text-[#908fa0]">{stage.name}:</span>
                <span className="font-mono font-semibold text-white">
                  {stage.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stage Latency Breakdown */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans">
              Stage Latency Breakdown
            </h3>
            <span className="text-xs text-[#10b981]">All stages within SLA</span>
          </div>

          <div className="space-y-2.5">
            {stageLatencies.map((item) => (
              <div
                key={item.stage}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#171f33] border border-[#2d3449] text-xs"
              >
                <span className="text-white font-medium">{item.stage}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#c0c1ff]">{item.time}</span>
                  <span className="text-[#10b981] font-semibold text-[11px]">
                    {item.delta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsView;
