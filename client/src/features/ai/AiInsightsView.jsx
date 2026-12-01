import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { askAiCopilotThunk, fetchAiSummaryThunk } from "./aiSlice";
import { showToast } from "../ui/uiSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";
import FormattedAiText from "./FormattedAiText";

export function AiInsightsView() {
  const dispatch = useAppDispatch();
  const { activeWorkspaceId } = useAppSelector((state) => state.board);
  const { insights, chatMessages, isGenerating, isLoadingSummary } =
    useAppSelector((state) => state.ai);
  const [chatInput, setChatInput] = useState("");

  useEffect(() => {
    if (activeWorkspaceId) {
      dispatch(fetchAiSummaryThunk({ workspaceId: activeWorkspaceId }));
    }
  }, [activeWorkspaceId, dispatch]);

  const handleSendChat = (e) => {
    e.preventDefault();
    const query = chatInput.trim();
    if (!query || isGenerating) return;
    setChatInput("");
    dispatch(
      askAiCopilotThunk({
        workspaceId: activeWorkspaceId,
        question: query,
      }),
    );
  };

  const handleCopyBriefing = async () => {
    const { metrics } = insights;
    const text = [
      `# ${insights.workspaceName} — AI Executive Summary`,
      `Updated: ${insights.lastUpdated}`,
      ``,
      `## Metrics`,
      `- Active Tasks: ${metrics.totalActive} (${metrics.activePoints} pts)`,
      `- Completed Tasks: ${metrics.totalCompleted} (${metrics.completedPoints} pts)`,
      `- Completion Rate: ${metrics.completionRate}%`,
      `- Critical Items: ${metrics.criticalCount}`,
      ``,
      `## Synthesis`,
      insights.synthesis,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      dispatch(showToast({ message: "Executive briefing copied to clipboard", type: "success" }));
    } catch {
      dispatch(showToast({ message: "Unable to copy briefing", type: "error" }));
    }
  };

  const blockers = insights.blockers || [];
  const capacityMetrics = insights.capacityMetrics || [];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2d3449] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <Icon name="psychology" size={16} className="text-[#8b5cf6]" />
            <span>AI Board Intelligence Hub</span>
            <span>•</span>
            <span className="text-[#10b981] font-semibold">Live Telemetry</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans">
            {insights.workspaceName} Executive Summary
          </h1>
          <p className="text-xs text-[#908fa0]">
            Updated {insights.lastUpdated} • Source:{" "}
            <span className="text-[#10b981] font-bold">{insights.confidence}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon="sync"
            disabled={isLoadingSummary}
            onClick={() =>
              dispatch(fetchAiSummaryThunk({ workspaceId: activeWorkspaceId }))
            }
          >
            {isLoadingSummary ? "Analyzing..." : "Regenerate Analysis"}
          </Button>
          <Button variant="ai" size="sm" icon="content_copy" onClick={handleCopyBriefing}>
            Copy Briefing
          </Button>
        </div>
      </div>

      {/* Synthesis Narrative Box */}
      <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 sm:p-6 shadow-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#c0c1ff]">
          <Icon name="auto_awesome" size={16} className="text-[#8b5cf6]" />
          <span>Synthesis Telemetry</span>
        </div>
        <p className="text-xs sm:text-sm text-[#dae2fd] leading-relaxed font-body">
          {insights.synthesis}
        </p>
      </div>

      {/* Two Column Layout: Blocker Detection & Capacity Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blocker Clusters */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
              <Icon name="warning" size={18} className="text-[#f43f5e]" />
              <span>AI Triage & Priority Risks</span>
            </h3>
            <span className="text-xs text-[#f43f5e] font-semibold bg-[#f43f5e]/10 px-2 py-0.5 rounded border border-[#f43f5e]/30">
              {blockers.length} Priority Item(s)
            </span>
          </div>

          <div className="space-y-3">
            {blockers.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#171f33] border border-[#2d3449] text-xs text-[#908fa0]">
                No critical or high-priority blockers detected in this workspace.
              </div>
            ) : (
              blockers.map((blk) => (
                <div
                  key={blk.id}
                  className="p-4 rounded-xl bg-[#171f33] border border-[#2d3449] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#c0c1ff]">
                        {blk.relatedKey}
                      </span>
                      <span className="font-semibold text-white">{blk.title}</span>
                    </div>
                    <Badge variant={blk.priority === "Critical" ? "critical" : "warning"} size="xs">
                      {blk.priority}
                    </Badge>
                  </div>

                  <p className="text-[#908fa0] leading-snug">{blk.impact}</p>

                  <div className="p-2.5 rounded-lg bg-[#0b1326] border border-[#2d3449] text-[#c0c1ff] flex items-start gap-2">
                    <Icon name="lightbulb" size={16} className="text-[#f59e0b] mt-0.5 flex-shrink-0" />
                    <span className="text-[11px] leading-relaxed">
                      <strong className="text-white">Suggested Action:</strong> {blk.suggestedAction}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Capacity vs Workload Heatmap */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
              <Icon name="bar_chart" size={18} className="text-[#0ea5e9]" />
              <span>Team Capacity vs. Allocated Workload</span>
            </h3>
            <span className="text-xs text-[#10b981] font-semibold">
              {capacityMetrics.length} Active Member(s)
            </span>
          </div>

          <div className="space-y-3">
            {capacityMetrics.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#171f33] border border-[#2d3449] text-xs text-[#908fa0]">
                No accepted members found in this workspace yet.
              </div>
            ) : (
              capacityMetrics.map((eng) => {
                const percent = Math.min(Math.round((eng.assigned / eng.capacity) * 100), 100);
                const isOver = eng.status === "Overloaded";

                return (
                  <div key={eng.userId || eng.name} className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-medium">
                        {eng.name}{" "}
                        <span className="text-[10px] text-[#908fa0]">({eng.assignedCards} cards)</span>
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[#908fa0]">
                          {eng.assigned} / {eng.capacity} pts
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                            isOver
                              ? "bg-[#f43f5e]/20 text-[#f43f5e]"
                              : eng.status === "Full"
                              ? "bg-[#f59e0b]/20 text-[#f59e0b]"
                              : "bg-[#10b981]/20 text-[#10b981]"
                          }`}
                        >
                          {eng.status}
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2 bg-[#0b1326] rounded-full overflow-hidden border border-[#2d3449]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isOver
                            ? "bg-[#f43f5e]"
                            : eng.status === "Full"
                            ? "bg-[#f59e0b]"
                            : "bg-[#10b981]"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Interactive AI Chat Stream */}
      <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#2d3449] pb-3">
          <div className="flex items-center gap-2">
            <Icon name="smart_toy" size={18} className="text-[#8b5cf6]" />
            <h3 className="text-sm font-bold text-white font-sans">
              Interactive Workspace Copilot
            </h3>
          </div>
          <span className="text-[10px] text-[#908fa0] font-mono">
            Powered by live PostgreSQL telemetry
          </span>
        </div>

        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {chatMessages.length === 0 && (
            <p className="text-xs text-[#908fa0]">
              Ask about blockers, story points, team capacity, or column distribution.
            </p>
          )}
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded-xl text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-[#6366f1]/20 border border-[#6366f1]/40 text-white ml-8"
                  : "bg-[#171f33] border border-[#2d3449] text-[#dae2fd] mr-8"
              }`}
            >
              {msg.sender === "ai" ? <FormattedAiText text={msg.text} /> : msg.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSendChat} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask anything about this workspace..."
            className="flex-1 bg-[#0b1326] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-[#dae2fd] focus:outline-none focus:border-[#8083ff]"
          />
          <Button variant="ai" size="sm" type="submit" disabled={isGenerating}>
            {isGenerating ? "Thinking..." : "Ask AI"}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default AiInsightsView;
