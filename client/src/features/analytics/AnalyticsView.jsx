import React from "react";
import { useAppSelector } from "../../app/hooks";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function AnalyticsView() {
  const { cards, columns, history, workspaces, activeWorkspaceId } =
    useAppSelector((state) => state.board);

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

  const activePoints = cards.reduce(
    (sum, c) => sum + (Number(c.storyPoints) || 0),
    0,
  );
  const doneActivePoints = activeDoneCards.reduce(
    (sum, c) => sum + (Number(c.storyPoints) || 0),
    0,
  );
  const archivedPoints = history.reduce(
    (sum, c) => sum + (Number(c.story_points) || 0),
    0,
  );
  const completedPoints = doneActivePoints + archivedPoints;
  const totalPoints = activePoints + archivedPoints;
  const remainingPoints = Math.max(totalPoints - completedPoints, 0);

  const completionPercent =
    totalCardsCount > 0
      ? Math.round((completedCardsCount / totalCardsCount) * 100)
      : 0;

  const totalActiveCards = cards.length;
  const cfdStages = columns.map((col) => {
    const colCards = cards.filter((c) => c.columnId === col.id);
    const count = colCards.length;
    const points = colCards.reduce(
      (sum, c) => sum + (Number(c.storyPoints) || 0),
      0,
    );
    const pct =
      totalActiveCards > 0 ? Math.round((count / totalActiveCards) * 100) : 0;
    return {
      id: col.id,
      name: col.title,
      count,
      points,
      color: col.color || "#6366f1",
      percent: `${pct}%`,
    };
  });

  const exportAnalyticsCsv = () => {
    const header = "Column,Cards,StoryPoints,Share\n";
    const rows = cfdStages
      .map((s) => `"${s.name}",${s.count},${s.points},"${s.percent}"`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${workspaceName.toLowerCase().replace(/\s+/g, "_")}_analytics.csv`;
    a.click();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2d3449] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Active Workspace</span>
            <span>•</span>
            <span>{workspaceName}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans mt-1">
            {workspaceName} Velocity & System Diagnostics
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon="download"
            onClick={exportAnalyticsCsv}
          >
            CSV Export
          </Button>
        </div>
      </div>

      {/* Top 3 Diagnostic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Completed Points */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Completed Story Points</span>
            <Icon name="speed" size={18} className="text-[#10b981]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {completedPoints}
            </span>
            <span className="text-sm font-mono text-[#908fa0]">
              / {totalPoints} pts
            </span>
          </div>
          <div className="text-xs text-[#908fa0] mt-2">
            {remainingPoints} pts remaining across active cards
          </div>
        </div>

        {/* Completed Cards */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Completed Cards</span>
            <Icon name="task_alt" size={18} className="text-[#6366f1]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {completedCardsCount}
            </span>
            <span className="text-sm text-[#908fa0]">
              / {totalCardsCount} total
            </span>
          </div>
          <div className="text-xs text-[#10b981] font-semibold mt-2">
            {history.length} archived in History
          </div>
        </div>

        {/* Completion Health */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-2">
            <span>Completion Rate</span>
            <Icon name="waves" size={18} className="text-[#0ea5e9]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono">
              {completionPercent}%
            </span>
            <span className="text-sm text-[#10b981]">
              {totalCardsCount === 0 ? "No cards yet" : "Live"}
            </span>
          </div>
          <div className="text-xs text-[#dae2fd] mt-2">
            {columns.length} active {columns.length === 1 ? "column" : "columns"} •{" "}
            {totalActiveCards} active {totalActiveCards === 1 ? "card" : "cards"}
          </div>
        </div>
      </div>

      {/* Cumulative Flow & Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cumulative Flow Distribution */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans">
              Cumulative Flow Distribution (CFD)
            </h3>
            <span className="text-xs text-[#908fa0]">
              {totalActiveCards} Active {totalActiveCards === 1 ? "Card" : "Cards"}
            </span>
          </div>

          <div className="w-full h-8 rounded-xl overflow-hidden flex bg-[#0b1326] p-1 border border-[#2d3449]">
            {totalActiveCards === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-[11px] text-[#908fa0]">
                No active cards
              </div>
            ) : (
              cfdStages.map((stage) =>
                stage.count > 0 ? (
                  <div
                    key={stage.id}
                    className="h-full rounded-sm transition-all"
                    style={{
                      width: stage.percent,
                      backgroundColor: stage.color,
                    }}
                    title={`${stage.name}: ${stage.count} cards (${stage.percent})`}
                  />
                ) : null,
              )
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
            {cfdStages.map((stage) => (
              <div key={stage.id} className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: stage.color }}
                />
                <span className="text-[#908fa0] truncate">{stage.name}:</span>
                <span className="font-mono font-semibold text-white">
                  {stage.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Column Breakdown */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans">
              Column Breakdown
            </h3>
            <span className="text-xs text-[#10b981] font-mono">Live</span>
          </div>

          <div className="space-y-2.5">
            {cfdStages.length === 0 ? (
              <div className="text-xs text-[#908fa0] py-4 text-center">
                No columns in this board yet.
              </div>
            ) : (
              cfdStages.map((stage) => (
                <div
                  key={stage.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#0b1326] border border-[#2d3449] text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    <span className="font-medium text-white">{stage.name}</span>
                  </div>
                  <div className="flex items-center gap-4 font-mono">
                    <span className="text-[#dae2fd]">{stage.count} cards</span>
                    <span className="text-[#10b981]">{stage.points} pts</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsView;
