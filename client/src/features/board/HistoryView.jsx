import React from "react";
import { useAppSelector } from "../../app/hooks";
import Badge from "../../components/common/Badge";
import Icon from "../../components/common/Icon";

export function HistoryView() {
  const { history } = useAppSelector((state) => state.board);
  const { members } = useAppSelector((state) => state.rbac);
  const { user: authUser } = useAppSelector((state) => state.auth);

  const resolveAssigneeNames = (ids = []) => {
    const people = [
      ...(authUser ? [{ user_id: authUser.id, name: authUser.name }] : []),
      ...members,
    ];
    return ids
      .map((id) => people.find((p) => String(p.user_id ?? p.id) === String(id))?.name)
      .filter(Boolean);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      <div className="flex items-center justify-between border-b border-[#2d3449] pb-4">
        <div>
          <div className="text-xs font-mono text-[#10b981] uppercase tracking-wider">
            Archive & Audit
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white mt-1">
            Completed History ({history.length})
          </h1>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-10 text-center text-xs text-[#908fa0]">
          No completed cards yet. Move a card to Done and click{" "}
          <span className="text-[#10b981] font-semibold">Completed</span> to
          archive it here.
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const assignees = resolveAssigneeNames(item.assignee_ids);
            const completedDate = item.completed_at
              ? new Date(item.completed_at).toLocaleString()
              : "Just now";

            return (
              <div
                key={item.id}
                className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#c0c1ff]">
                      WRK-{item.id}
                    </span>
                    <Badge variant={item.priority || "Medium"} size="xs" dot>
                      {item.priority || "Medium"}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
                      <Icon name="check_circle" size={12} />
                      Completed
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-white">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="text-xs text-[#908fa0] line-clamp-2">
                      {item.description}
                    </p>
                  )}

                  {item.labels?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {item.labels.map((lbl) => (
                        <span
                          key={lbl}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-[#0b1326] border border-[#334155] text-[#908fa0]"
                        >
                          {lbl}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:items-end gap-1 text-[11px] text-[#908fa0] flex-shrink-0">
                  {assignees.length > 0 && (
                    <div className="text-[#dae2fd]">
                      Assigned: <span className="font-semibold text-white">{assignees.join(", ")}</span>
                    </div>
                  )}
                  <div>
                    Completed by{" "}
                    <span className="text-white font-medium">
                      {item.completed_by_name || "Member"}
                    </span>
                  </div>
                  <div className="font-mono text-[10px]">{completedDate}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HistoryView;
