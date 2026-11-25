import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { sendUserQuery, receiveAiResponse, regenerateTelemetry } from "./aiSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function AiInsightsView() {
  const dispatch = useAppDispatch();
  const { insights, chatMessages, isGenerating } = useAppSelector(
    (state) => state.ai
  );
  const [chatInput, setChatInput] = useState("");

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const query = chatInput.trim();
    dispatch(sendUserQuery(query));
    setChatInput("");

    // Simulate AI response
    setTimeout(() => {
      let reply = `Based on current sprint telemetry: With 64 points burned and 12% faster velocity, Sprint 24 is trending on track to finish 1.5 days early if CORE-445 is unblocked.`;
      if (query.toLowerCase().includes("block") || query.toLowerCase().includes("iam")) {
        reply = `CORE-445 (AWS IAM isolation) has been stalled for 18h awaiting SecOps clearance. This creates an indirect dependency risk for the PostgreSQL v16 migration on Day 10. Recommend escalating to Cloud Team Lead.`;
      }
      dispatch(receiveAiResponse(reply));
    }, 800);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      {/* Header Banner (Screen 6) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2d3449] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <Icon name="psychology" size={16} className="text-[#8b5cf6]" />
            <span>AI Board Intelligence Hub</span>
            <span>•</span>
            <span className="text-[#10b981] font-semibold">Live Telemetry</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans">
            Sprint 24 Executive Synthesis: High Throughput with Schema Valve Sensitivity
          </h1>
          <p className="text-xs text-[#908fa0]">
            {insights.engineVersion} • Updated {insights.lastUpdated} • Confidence Index:{" "}
            <span className="text-[#10b981] font-bold">{insights.confidence}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon="sync"
            onClick={() => dispatch(regenerateTelemetry())}
          >
            Regenerate Analysis
          </Button>
          <Button variant="ai" size="sm" icon="share">
            Executive Briefing (PDF)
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
              <span>AI Triage & Blocker Detection</span>
            </h3>
            <span className="text-xs text-[#f43f5e] font-semibold bg-[#f43f5e]/10 px-2 py-0.5 rounded border border-[#f43f5e]/30">
              {insights.blockers.length} Active Impairments
            </span>
          </div>

          <div className="space-y-3">
            {insights.blockers.map((blk) => (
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
                  <Badge variant="critical" size="xs">
                    Stalled {blk.stalledHours}h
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
            ))}
          </div>
        </div>

        {/* Capacity vs Workload Heatmap */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
              <Icon name="bar_chart" size={18} className="text-[#0ea5e9]" />
              <span>Team Capacity vs. Allocated Workload Heatmap</span>
            </h3>
            <span className="text-xs text-[#10b981] font-semibold">92% Health</span>
          </div>

          <div className="space-y-3">
            {insights.capacityMetrics.map((eng) => {
              const percent = Math.min(Math.round((eng.assigned / eng.capacity) * 100), 100);
              const isOver = eng.status === "Overloaded";

              return (
                <div key={eng.name} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">{eng.name}</span>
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

                  {/* Progress bar */}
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
            })}
          </div>
        </div>
      </div>

      {/* Interactive AI Chat Stream */}
      <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#2d3449] pb-3">
          <div className="flex items-center gap-2">
            <Icon name="smart_toy" size={18} className="text-[#8b5cf6]" />
            <h3 className="text-sm font-bold text-white font-sans">
              Conversational Telemetry & RAG Assistant
            </h3>
          </div>
          <span className="text-xs text-[#908fa0]">Ask about cards, commits, and risks</span>
        </div>

        {/* Chat Stream History */}
        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.sender === "ai" && (
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white flex-shrink-0">
                  <Icon name="auto_awesome" size={14} />
                </div>
              )}
              <div
                className={`max-w-xl p-3 rounded-xl text-xs leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-[#6366f1] text-white rounded-br-none"
                    : "bg-[#171f33] border border-[#2d3449] text-[#dae2fd] rounded-bl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isGenerating && (
            <div className="flex items-center gap-2 text-xs text-[#c0c1ff]">
              <span className="w-2 h-2 rounded-full bg-[#6366f1] animate-ping" />
              <span>Analyzing board state and dependencies...</span>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendChat} className="flex gap-2 pt-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask AI about Sprint 24 (e.g. 'What is blocking CORE-445?')..."
            className="flex-1 bg-[#171f33] border border-[#2d3449] rounded-xl px-4 py-2.5 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
          />
          <Button type="submit" variant="ai" size="sm" icon="send">
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}

export default AiInsightsView;
