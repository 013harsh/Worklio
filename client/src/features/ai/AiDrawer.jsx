import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { toggleAiDrawer } from "../ui/uiSlice";
import { sendUserQuery, receiveAiResponse } from "./aiSlice";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function AiDrawer() {
  const dispatch = useAppDispatch();
  const { isAiDrawerOpen } = useAppSelector((state) => state.ui);
  const { chatMessages, isGenerating } = useAppSelector((state) => state.ai);
  const [inputVal, setInputVal] = useState("");

  if (!isAiDrawerOpen) return null;

  const quickPrompts = [
    { label: "⚡ Active Blockers", query: "What are the active blockers currently in Sprint 24?" },
    { label: "📈 Velocity Health", query: "How is our burndown rate tracking compared to Sprint 23?" },
    { label: "👥 Capacity Risk", query: "Are any engineers currently overloaded with story points?" },
  ];

  const handleSendQuery = (text) => {
    if (!text.trim()) return;
    dispatch(sendUserQuery(text));
    setInputVal("");

    setTimeout(() => {
      let reply = `Based on current sprint telemetry: With 64 points burned and 12% faster velocity, Sprint 24 is trending on track to finish 1.5 days early if CORE-445 is unblocked.`;
      const q = text.toLowerCase();
      if (q.includes("block") || q.includes("iam")) {
        reply = `CRITICAL BLOCKER: CORE-445 (AWS IAM role boundary & KMS key isolation) is stalled for 18h awaiting SecOps sign-off. This threatens the PostgreSQL v16 replication credentials milestone on Sprint Day 10.`;
      } else if (q.includes("velocity") || q.includes("burndown")) {
        reply = `VELOCITY SUMMARY: 64/92 points burned (68% complete). Run-rate is 18.2 pts/day, pacing 12% ahead of Sprint 23. Average cycle time is down to 2.4 days with zero stage-latency SLA breaches.`;
      } else if (q.includes("capacity") || q.includes("overload")) {
        reply = `CAPACITY REVIEW: Liam Keller is currently allocated 18 pts against a 15 pt recommended threshold (Overloaded due to CORE-401). Alex Rivera and Elena Rostova have capacity buffer to absorb PR reviews.`;
      }
      dispatch(receiveAiResponse(reply));
    }, 700);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSendQuery(inputVal);
  };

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
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3449] bg-[#171f33]/80">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6366f1] to-[#8b5cf6] flex items-center justify-center text-white">
              <Icon name="auto_awesome" size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-sans">
                TaskFlow Neural Copilot
              </h2>
              <p className="text-[10px] text-[#10b981] font-mono">
                Telemetry active • 96.8% confidence
              </p>
            </div>
          </div>
          <button
            onClick={() => dispatch(toggleAiDrawer())}
            className="p-1 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#222a3d]"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 border-b border-[#2d3449] bg-[#0b1326]/60 flex flex-wrap gap-1.5">
          {quickPrompts.map((p) => (
            <button
              key={p.label}
              onClick={() => handleSendQuery(p.query)}
              className="px-2.5 py-1 rounded-lg bg-[#171f33] hover:bg-[#1e293b] border border-[#2d3449] text-[11px] text-[#dae2fd] hover:text-white transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                {msg.text}
              </div>
            </div>
          ))}

          {isGenerating && (
            <div className="text-xs text-[#c0c1ff] flex items-center gap-2 p-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6366f1] animate-ping" />
              <span>Analyzing telemetry...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-3 border-t border-[#2d3449] bg-[#171f33]/60 flex gap-2">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ask AI about Sprint 24..."
            className="flex-1 bg-[#0b1326] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
          />
          <Button type="submit" variant="ai" size="sm" icon="send">
            Ask
          </Button>
        </form>
      </div>
    </div>
  );
}

export default AiDrawer;
