import React, { useEffect, useRef, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setActiveView, toggleAiDrawer } from "../ui/uiSlice";
import {
  askAiCopilotThunk,
  clearAiChat,
  fetchAiSummaryThunk,
} from "./aiSlice";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";
import FormattedAiText from "./FormattedAiText";

export function AiDrawer() {
  const dispatch = useAppDispatch();
  const { isAiDrawerOpen } = useAppSelector((state) => state.ui);
  const { activeWorkspaceId } = useAppSelector((state) => state.board);
  const { insights, chatMessages, isGenerating, isLoadingSummary } =
    useAppSelector((state) => state.ai);
  const [inputVal, setInputVal] = useState("");
  const [isSummaryCollapsed, setIsSummaryCollapsed] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isAiDrawerOpen && activeWorkspaceId) {
      dispatch(fetchAiSummaryThunk({ workspaceId: activeWorkspaceId }));
    }
  }, [isAiDrawerOpen, activeWorkspaceId, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isGenerating]);

  if (!isAiDrawerOpen) return null;

  const quickPrompts = [
    { label: "⚡ Critical Blockers", query: "What are the active critical blockers in this workspace?" },
    { label: "📈 Progress & Points", query: "What is our current progress and story points summary?" },
    { label: "👥 Team Workload", query: "How is team workload and capacity distributed?" },
    { label: "📋 Columns", query: "Give me the column breakdown for this board." },
  ];

  const handleSendQuery = (text) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating) return;
    setInputVal("");
    dispatch(
      askAiCopilotThunk({
        workspaceId: activeWorkspaceId,
        question: trimmed,
      }),
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSendQuery(inputVal);
  };

  const { metrics } = insights;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#060e20]/60 backdrop-blur-sm transition-opacity"
        onClick={() => dispatch(toggleAiDrawer())}
      />

      {/* Slide-over Drawer */}
      <div className="relative w-full max-w-md bg-[#131b2e] border-l border-[#2d3449] shadow-modal z-10 flex flex-col h-full animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#2d3449] bg-[#171f33]/80">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white">
              <Icon name="auto_awesome" size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-sans">
                Worklio AI Summary
              </h2>
              <p className="text-[10px] text-[#10b981] font-mono">
                {insights.workspaceName} • {insights.confidence} • {insights.lastUpdated}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {chatMessages.length > 0 && (
              <button
                onClick={() => dispatch(clearAiChat())}
                title="Clear Chat"
                className="p-1.5 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#222a3d]"
              >
                <Icon name="delete_sweep" size={16} />
              </button>
            )}
            <button
              onClick={() =>
                dispatch(fetchAiSummaryThunk({ workspaceId: activeWorkspaceId }))
              }
              title="Refresh Summary"
              className="p-1.5 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#222a3d]"
            >
              <Icon
                name="sync"
                size={16}
                className={isLoadingSummary ? "animate-spin text-[#8083ff]" : ""}
              />
            </button>
            <button
              onClick={() => dispatch(toggleAiDrawer())}
              title="Close"
              className="p-1.5 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#222a3d]"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>

        {/* Live Executive Summary Snapshot */}
        <div className="px-4 py-3 border-b border-[#2d3449] bg-[#0b1326]/80 space-y-2.5">
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="py-1.5 px-2 rounded-lg bg-[#171f33] border border-[#2d3449]">
              <div className="text-[10px] text-[#908fa0]">Active</div>
              <div className="text-xs font-bold text-white font-mono">
                {metrics.totalActive}
              </div>
            </div>
            <div className="py-1.5 px-2 rounded-lg bg-[#171f33] border border-[#2d3449]">
              <div className="text-[10px] text-[#908fa0]">Done</div>
              <div className="text-xs font-bold text-[#10b981] font-mono">
                {metrics.totalCompleted}
              </div>
            </div>
            <div className="py-1.5 px-2 rounded-lg bg-[#171f33] border border-[#2d3449]">
              <div className="text-[10px] text-[#908fa0]">Progress</div>
              <div className="text-xs font-bold text-[#c0c1ff] font-mono">
                {metrics.completionRate}%
              </div>
            </div>
            <div className="py-1.5 px-2 rounded-lg bg-[#171f33] border border-[#2d3449]">
              <div className="text-[10px] text-[#908fa0]">Critical</div>
              <div className="text-xs font-bold text-[#f43f5e] font-mono">
                {metrics.criticalCount}
              </div>
            </div>
          </div>

          {!isSummaryCollapsed && (
            <div className="text-xs text-[#dae2fd] leading-relaxed bg-[#171f33] border border-[#2d3449] rounded-xl p-2.5 max-h-28 overflow-y-auto">
              {isLoadingSummary ? (
                "Analyzing live workspace data..."
              ) : (
                <FormattedAiText text={insights.synthesis} />
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                dispatch(toggleAiDrawer());
                dispatch(setActiveView("aiInsights"));
              }}
              className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold text-[#c0c1ff] bg-[#8083ff]/15 hover:bg-[#8083ff]/25 border border-[#8083ff]/30 transition-colors"
            >
              Open Full AI Insights Hub →
            </button>
            <button
              onClick={() => setIsSummaryCollapsed((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg text-[11px] text-[#908fa0] hover:text-white bg-[#171f33] border border-[#2d3449] transition-colors"
            >
              {isSummaryCollapsed ? "Show Summary" : "Hide"}
            </button>
          </div>
        </div>

        {/* Quick Suggestion Chips (horizontal scroll to save vertical space) */}
        <div className="px-3 py-2 border-b border-[#2d3449] bg-[#0b1326]/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {quickPrompts.map((p) => (
            <button
              key={p.label}
              onClick={() => handleSendQuery(p.query)}
              className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-[#171f33] hover:bg-[#1e293b] border border-[#2d3449] text-[11px] text-[#dae2fd] hover:text-white transition-colors whitespace-nowrap"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {chatMessages.length === 0 && (
            <div className="text-center text-xs text-[#908fa0] py-8">
              Ask a question about <span className="text-white font-medium">{insights.workspaceName}</span> or tap a quick prompt above.
            </div>
          )}

          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2 ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.sender === "ai" && (
                <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white flex-shrink-0 mt-0.5">
                  <Icon name="auto_awesome" size={12} />
                </div>
              )}
              <div
                className={`p-3 rounded-xl text-xs leading-relaxed max-w-[85%] ${
                  msg.sender === "user"
                    ? "bg-[#6366f1] text-white rounded-br-none"
                    : "bg-[#171f33] border border-[#2d3449] text-[#dae2fd] rounded-bl-none"
                }`}
              >
                {msg.sender === "ai" ? (
                  <FormattedAiText text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}

          {isGenerating && (
            <div className="text-xs text-[#c0c1ff] flex items-center gap-2 p-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1] animate-ping" />
              <span>Thinking with {insights.aiProvider || "AI"}...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-3 border-t border-[#2d3449] bg-[#171f33] flex gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask AI about tasks, blockers, members..."
            className="flex-1 bg-[#0b1326] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-[#dae2fd] focus:outline-none focus:border-[#8083ff]"
          />
          <Button variant="ai" size="sm" type="submit" disabled={isGenerating || !inputVal.trim()}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}

export default AiDrawer;
