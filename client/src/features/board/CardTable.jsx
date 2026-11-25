import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { openCardDetail, updateCard } from "./boardSlice";
import Badge from "../../components/common/Badge";
import { AvatarGroup } from "../../components/common/Avatar";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";
import { INITIAL_USERS } from "../../data/initialData";

export function CardTable() {
  const dispatch = useAppDispatch();
  const { cards, columns, sprint, filters } = useAppSelector(
    (state) => state.board
  );

  const [sortField, setSortField] = useState("priority");
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedCards, setSelectedCards] = useState([]);

  // Filter cards
  const filtered = cards.filter((card) => {
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchKey = card.key.toLowerCase().includes(q);
      const matchTitle = card.title.toLowerCase().includes(q);
      if (!matchKey && !matchTitle) return false;
    }
    if (filters.priority !== "All" && card.priority !== filters.priority) return false;
    if (filters.assignee !== "All" && !card.assigneeIds.includes(filters.assignee)) return false;
    return true;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortField === "priority") {
      const pWeights = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      const diff = (pWeights[b.priority] || 0) - (pWeights[a.priority] || 0);
      return sortAsc ? -diff : diff;
    }
    if (sortField === "key") {
      return sortAsc ? a.key.localeCompare(b.key) : b.key.localeCompare(a.key);
    }
    if (sortField === "points") {
      return sortAsc ? a.storyPoints - b.storyPoints : b.storyPoints - a.storyPoints;
    }
    return 0;
  });

  const toggleSelectCard = (id) => {
    setSelectedCards((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCards.length === sorted.length) {
      setSelectedCards([]);
    } else {
      setSelectedCards(sorted.map((c) => c.id));
    }
  };

  const exportCsv = () => {
    const headers = "Key,Title,Status,Priority,Points,Assignees\n";
    const rows = sorted
      .map((c) => {
        const col = columns.find((col) => col.id === c.columnId)?.title || "";
        const assignees = c.assigneeIds
          .map((id) => INITIAL_USERS.find((u) => u.id === id)?.name)
          .join("; ");
        return `"${c.key}","${c.title}","${col}","${c.priority}",${c.storyPoints},"${assignees}"`;
      })
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sprint_24_table_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Table Metric Header Strip (Screen 5) */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#2d3449] bg-[#0e162a]/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#171f33] border border-[#2d3449] flex items-center justify-center text-[#c0c1ff]">
            <Icon name="table_chart" size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white font-sans">
                Active Sprint Canvas
              </h2>
              <span className="text-xs bg-[#171f33] text-[#c0c1ff] px-2 py-0.5 rounded font-mono">
                {sorted.length} items
              </span>
            </div>
            <p className="text-[11px] text-[#908fa0]">
              Real-time linear dataset for multi-engineer delivery and capacity tracking.
            </p>
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#171f33] border border-[#2d3449]">
            <span className="text-[10px] text-[#908fa0] uppercase tracking-wider font-semibold">
              Burndown
            </span>
            <span className="font-mono font-bold text-white">68.4%</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#171f33] border border-[#2d3449]">
            <span className="text-[10px] text-[#908fa0] uppercase tracking-wider font-semibold">
              Run-Rate
            </span>
            <span className="font-mono font-bold text-[#10b981]">18.2 pts/d</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f43f5e]/10 border border-[#f43f5e]/30 text-[#f43f5e]">
            <span className="text-[10px] uppercase tracking-wider font-semibold">
              Blocked
            </span>
            <span className="font-mono font-bold">1 Card</span>
          </div>

          <Button variant="secondary" size="sm" icon="download" onClick={exportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Spreadsheet Table Container */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl overflow-hidden shadow-card">
          <table className="w-full text-left border-collapse text-xs">
            {/* Table Header */}
            <thead>
              <tr className="border-b border-[#2d3449] bg-[#171f33] text-[#908fa0] select-none">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={
                      selectedCards.length === sorted.length && sorted.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="rounded border-[#334155] text-[#6366f1] focus:ring-0 bg-[#0b1326] cursor-pointer"
                  />
                </th>
                <th
                  onClick={() => {
                    setSortField("key");
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-4 font-semibold uppercase tracking-wider cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Key & Name</span>
                    <Icon name="unfold_more" size={14} />
                  </div>
                </th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th
                  onClick={() => {
                    setSortField("priority");
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-4 font-semibold uppercase tracking-wider cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Priority</span>
                    <Icon name="unfold_more" size={14} />
                  </div>
                </th>
                <th
                  onClick={() => {
                    setSortField("points");
                    setSortAsc(!sortAsc);
                  }}
                  className="py-3 px-4 font-semibold uppercase tracking-wider cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1">
                    <span>Points</span>
                    <Icon name="unfold_more" size={14} />
                  </div>
                </th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">
                  Assignees
                </th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">
                  Due Window
                </th>
              </tr>
            </thead>

            {/* Table Rows */}
            <tbody className="divide-y divide-[#2d3449]/60">
              {sorted.map((card) => {
                const currentColumn = columns.find((c) => c.id === card.columnId);
                const assignees = card.assigneeIds
                  .map((id) => INITIAL_USERS.find((u) => u.id === id))
                  .filter(Boolean);
                const isSelected = selectedCards.includes(card.id);

                return (
                  <tr
                    key={card.id}
                    onClick={() => dispatch(openCardDetail(card.id))}
                    className={`group hover:bg-[#1e293b]/70 cursor-pointer transition-colors ${
                      isSelected ? "bg-[#6366f1]/10" : ""
                    }`}
                  >
                    <td
                      className="py-3 px-4"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectCard(card.id);
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="rounded border-[#334155] text-[#6366f1] focus:ring-0 bg-[#0b1326] cursor-pointer"
                      />
                    </td>

                    {/* Key & Title */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-[#c0c1ff]">
                          {card.key}
                        </span>
                        <span className="text-white font-medium group-hover:text-[#c0c1ff] transition-colors truncate max-w-md">
                          {card.title}
                        </span>
                        {card.isBlocked && (
                          <span className="text-[10px] text-[#f43f5e] font-semibold bg-[#f43f5e]/10 px-1.5 py-0.5 rounded border border-[#f43f5e]/30">
                            BLOCKED
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Status dropdown */}
                    <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={card.columnId}
                        onChange={(e) =>
                          dispatch(
                            updateCard({
                              id: card.id,
                              updates: { columnId: e.target.value },
                            })
                          )
                        }
                        className="bg-[#171f33] border border-[#2d3449] rounded-lg px-2 py-1 text-xs text-[#dae2fd] focus:outline-none focus:border-[#6366f1] cursor-pointer"
                      >
                        {columns.map((c) => (
                          <option key={c.id} value={c.id} className="bg-[#171f33]">
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Priority */}
                    <td className="py-3 px-4">
                      <Badge variant={card.priority} size="xs" dot={true}>
                        {card.priority}
                      </Badge>
                    </td>

                    {/* Story Points */}
                    <td className="py-3 px-4 font-mono text-[#dae2fd]">
                      {card.storyPoints} pts
                    </td>

                    {/* Assignees */}
                    <td className="py-3 px-4">
                      <AvatarGroup users={assignees} max={3} size="xs" />
                    </td>

                    {/* Due */}
                    <td className="py-3 px-4 text-[#908fa0]">
                      {card.dueWindow || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default CardTable;
