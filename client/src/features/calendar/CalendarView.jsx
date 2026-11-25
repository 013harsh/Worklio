import React from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { openCardDetail } from "../board/boardSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function CalendarView() {
  const dispatch = useAppDispatch();
  const { cards } = useAppSelector((state) => state.board);

  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // 14-day Sprint Calendar Grid
  const calendarDays = [
    { day: "Oct 10", sprintDay: "Day 1", cards: cards.filter((c) => c.dueWindow?.includes("Oct 10")) },
    { day: "Oct 11", sprintDay: "Day 2", cards: cards.filter((c) => c.dueWindow?.includes("Oct 11")) },
    { day: "Oct 12", sprintDay: "Day 3", cards: [] },
    { day: "Oct 13", sprintDay: "Day 4", cards: [] },
    { day: "Oct 14", sprintDay: "Day 5", cards: cards.filter((c) => c.dueWindow?.includes("Oct 14")) },
    { day: "Oct 15", sprintDay: "Day 6 (Today)", isToday: true, cards: cards.filter((c) => c.dueWindow?.includes("Oct 15")) },
    { day: "Oct 16", sprintDay: "Day 7", cards: [] },
    { day: "Oct 17", sprintDay: "Day 8", cards: [] },
    { day: "Oct 18", sprintDay: "Day 9", cards: cards.filter((c) => c.dueWindow?.includes("Oct 18")) },
    { day: "Oct 19", sprintDay: "Day 10", cards: cards.filter((c) => c.dueWindow?.includes("Oct 19")) },
    { day: "Oct 20", sprintDay: "Day 11", cards: cards.filter((c) => c.dueWindow?.includes("Oct 20")) },
    { day: "Oct 21", sprintDay: "Day 12", cards: cards.filter((c) => c.dueWindow?.includes("Oct 21")) },
    { day: "Oct 22", sprintDay: "Day 13", cards: cards.filter((c) => c.dueWindow?.includes("Oct 22")) },
    { day: "Oct 24", sprintDay: "Day 14 (Release)", cards: cards.filter((c) => c.dueWindow?.includes("Oct 24")) },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#0b1326]">
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#20293d] pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Active Sprint</span>
            <span>•</span>
            <span>Sprint 24 Release Schedule</span>
          </div>
          <h2 className="text-xl font-bold text-white font-sans mt-0.5">
            October 2024 Delivery Schedule
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon="chevron_left">
            Prev
          </Button>
          <Button variant="secondary" size="sm" icon="chevron_right">
            Next
          </Button>
          <Button variant="primary" size="sm" icon="today">
            Today
          </Button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-3 text-center text-xs font-semibold text-[#908fa0] uppercase tracking-wider py-1">
        {daysOfWeek.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Calendar 14-day Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {calendarDays.map((cDay) => (
          <div
            key={cDay.day}
            className={`min-h-[140px] rounded-2xl p-3 border flex flex-col justify-between transition-colors ${
              cDay.isToday
                ? "bg-[#131b2e] border-[#6366f1] ring-1 ring-[#6366f1]/40"
                : "bg-[#131b2e]/60 border-[#20293d] hover:border-[#334155]"
            }`}
          >
            {/* Day Header */}
            <div className="flex items-center justify-between mb-2">
              <span
                className={`text-xs font-bold font-mono ${
                  cDay.isToday ? "text-[#c0c1ff]" : "text-white"
                }`}
              >
                {cDay.day}
              </span>
              <span className="text-[10px] text-[#908fa0] font-mono">
                {cDay.sprintDay}
              </span>
            </div>

            {/* Scheduled Cards in this Day */}
            <div className="space-y-1.5 flex-1 overflow-y-auto">
              {cDay.cards.map((c) => (
                <div
                  key={c.id}
                  onClick={() => dispatch(openCardDetail(c.id))}
                  className="p-1.5 rounded-lg bg-[#1e293b] hover:bg-[#253147] border border-[#2d3449] cursor-pointer text-[11px] space-y-1 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[#c0c1ff] font-semibold">
                      {c.key}
                    </span>
                    <Badge variant={c.priority} size="xs">
                      {c.priority}
                    </Badge>
                  </div>
                  <p className="text-white truncate font-medium">{c.title}</p>
                </div>
              ))}

              {cDay.cards.length === 0 && (
                <div className="h-full flex items-center justify-center text-[10px] text-[#464554] select-none">
                  No deliverables
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CalendarView;
