import React, { useState } from "react";
import { useAppDispatch } from "../../app/hooks";
import { showToast } from "../ui/uiSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function AutomationView() {
  const dispatch = useAppDispatch();

  const [workflows, setWorkflows] = useState([
    {
      id: "wf-1",
      title: "When Card moves to 'Code Review' ➔ Auto-assign Lead Reviewer",
      trigger: "Card Moved to Code Review",
      action: "Assign Staff Engineer (Alex Rivera) & post Slack alert",
      status: "Active",
      executions: 48,
    },
    {
      id: "wf-2",
      title: "When Dependency is Blocked > 12h ➔ Escalate to SecOps Channel",
      trigger: "Card Blocked Duration > 12 hours",
      action: "Trigger High-Priority incident webhook & email Tech Lead",
      status: "Active",
      executions: 3,
    },
    {
      id: "wf-3",
      title: "When All Checklist Items Complete ➔ Advance to 'Verified & Done'",
      trigger: "Checklist 100% Completed",
      action: "Move Card to Verified Column & log audit timestamp",
      status: "Active",
      executions: 24,
    },
    {
      id: "wf-4",
      title: "Daily Midnight Telemetry ➔ Generate Burndown & CFD Snapshot",
      trigger: "Cron Schedule: 00:00 UTC",
      action: "Store daily story points delta into PostgreSQL metrics store",
      status: "Active",
      executions: 14,
    },
  ]);

  const toggleWorkflow = (id) => {
    setWorkflows((prev) =>
      prev.map((wf) => {
        if (wf.id === id) {
          const newStatus = wf.status === "Active" ? "Paused" : "Active";
          dispatch(
            showToast({
              message: `Workflow ${newStatus.toLowerCase()}`,
              type: "info",
            })
          );
          return { ...wf, status: newStatus };
        }
        return wf;
      })
    );
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 bg-[#0b1326]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#20293d] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Automations & Event Rules</span>
            <span>•</span>
            <span>4 Workflows Active</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans mt-1">
            Sprint Automation Workflows
          </h1>
          <p className="text-xs text-[#908fa0]">
            Trigger automatic transitions, notifications, and webhooks on card state changes.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon="add"
          onClick={() =>
            dispatch(showToast({ message: "New automation builder opened", type: "info" }))
          }
        >
          New Automation
        </Button>
      </div>

      {/* Workflow Cards */}
      <div className="space-y-3.5">
        {workflows.map((wf) => (
          <div
            key={wf.id}
            className="p-5 rounded-2xl bg-[#131b2e] border border-[#20293d] hover:border-[#334155] transition-colors shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#171f33] border border-[#2d3449] flex items-center justify-center text-[#c0c1ff]">
                  <Icon name="bolt" size={18} />
                </span>
                <h3 className="text-sm font-bold text-white font-sans">
                  {wf.title}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#908fa0] pl-10.5">
                <span className="flex items-center gap-1">
                  <Icon name="input" size={14} className="text-[#6366f1]" />
                  <span>Trigger: {wf.trigger}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Icon name="play_arrow" size={14} className="text-[#10b981]" />
                  <span>Action: {wf.action}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 pl-10.5 sm:pl-0">
              <span className="text-xs font-mono text-[#908fa0]">
                {wf.executions} runs
              </span>
              <button
                onClick={() => toggleWorkflow(wf.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  wf.status === "Active"
                    ? "bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 hover:bg-[#10b981]/25"
                    : "bg-[#1e293b] text-[#908fa0] border border-[#334155] hover:text-white"
                }`}
              >
                {wf.status}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AutomationView;
