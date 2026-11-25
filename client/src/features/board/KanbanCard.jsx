import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { openCardDetail, moveCard, deleteCard } from "./boardSlice";
import { showToast } from "../ui/uiSlice";
import Badge from "../../components/common/Badge";
import { AvatarGroup } from "../../components/common/Avatar";
import Icon from "../../components/common/Icon";
import { INITIAL_USERS } from "../../data/initialData";

export function KanbanCard({ card, onDragStart }) {
  const dispatch = useAppDispatch();
  const { columns } = useAppSelector((state) => state.board);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const assignees = card.assigneeIds
    .map((id) => INITIAL_USERS.find((u) => u.id === id))
    .filter(Boolean);

  const completedChecklist =
    card.checklist?.filter((item) => item.completed).length || 0;
  const totalChecklist = card.checklist?.length || 0;

  const currentColumnIndex = columns.findIndex((c) => c.id === card.columnId);
  const nextColumn =
    currentColumnIndex < columns.length - 1 ? columns[currentColumnIndex + 1] : null;

  const handleQuickAdvance = (e) => {
    e.stopPropagation();
    if (nextColumn) {
      dispatch(
        moveCard({
          cardId: card.id,
          targetColumnId: nextColumn.id,
        })
      );
      dispatch(
        showToast({
          message: `${card.key} moved to ${nextColumn.title}`,
          type: "success",
        })
      );
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    dispatch(deleteCard(card.id));
    dispatch(
      showToast({
        message: `Deleted card ${card.key}`,
        type: "info",
      })
    );
  };

  return (
    <div
      draggable
      onDragStart={(e) => {
        setIsDragging(true);
        onDragStart(e, card.id);
      }}
      onDragEnd={() => setIsDragging(false)}
      onClick={() => dispatch(openCardDetail(card.id))}
      className={`group relative bg-[#1e293b] hover:bg-[#222a3d] border rounded-xl p-3.5 shadow-card hover:shadow-card-hover cursor-pointer transition-all duration-150 select-none ${
        isDragging ? "opacity-40 scale-95 border-[#6366f1]" : ""
      } ${
        card.isBlocked
          ? "border-[#f43f5e]/60 bg-[#1e293b]/95 ring-1 ring-[#f43f5e]/20"
          : "border-[#2d3449] hover:border-[#6366f1]/50"
      }`}
    >
      {/* Top row: Key, Priority, Quick Actions Menu */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-semibold text-[#c0c1ff]">
            {card.key}
          </span>
          <Badge variant={card.priority} size="xs" dot={true}>
            {card.priority}
          </Badge>
        </div>

        <div className="relative flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {nextColumn && (
            <button
              onClick={handleQuickAdvance}
              className="p-1 rounded bg-[#171f33] hover:bg-[#6366f1] text-[#908fa0] hover:text-white transition-colors"
              title={`Quick advance to ${nextColumn.title}`}
            >
              <Icon name="arrow_forward" size={13} />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsMenuOpen(!isMenuOpen);
            }}
            className="p-1 rounded hover:bg-[#171f33] text-[#908fa0] hover:text-white"
          >
            <Icon name="more_horiz" size={16} />
          </button>

          {/* Popover Action Menu */}
          {isMenuOpen && (
            <div
              className="absolute right-0 top-6 z-20 w-36 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(card.key);
                  dispatch(showToast({ message: `Copied ${card.key}`, type: "info" }));
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 hover:bg-[#171f33] text-[#dae2fd] flex items-center gap-1.5"
              >
                <Icon name="content_copy" size={14} />
                <span>Copy Key</span>
              </button>
              <button
                onClick={handleDelete}
                className="w-full text-left px-3 py-1.5 hover:bg-[#f43f5e]/15 text-[#f43f5e] flex items-center gap-1.5"
              >
                <Icon name="delete" size={14} />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Title */}
      <h4 className="text-xs sm:text-sm font-medium text-[#dae2fd] group-hover:text-white leading-snug line-clamp-2 mb-2.5">
        {card.title}
      </h4>

      {/* Blocked alert */}
      {card.isBlocked && (
        <div className="flex items-center gap-1.5 p-1.5 mb-2 rounded-lg bg-[#f43f5e]/10 border border-[#f43f5e]/30 text-[#f43f5e] text-[11px]">
          <Icon name="warning" size={14} />
          <span className="truncate">{card.blockerReason || "Blocked dependency"}</span>
        </div>
      )}

      {/* Labels */}
      {card.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {card.labels.map((lbl) => (
            <span
              key={lbl}
              className="text-[10px] px-1.5 py-0.5 rounded bg-[#131b2e] border border-[#334155] text-[#908fa0]"
            >
              {lbl}
            </span>
          ))}
        </div>
      )}

      {/* Bottom row: Subtasks, Points, Assignees */}
      <div className="flex items-center justify-between pt-2 border-t border-[#2d3449]/60 text-[#908fa0] text-[11px]">
        <div className="flex items-center gap-2.5">
          {totalChecklist > 0 && (
            <div
              className={`flex items-center gap-1 ${
                completedChecklist === totalChecklist
                  ? "text-[#10b981]"
                  : "text-[#908fa0]"
              }`}
              title={`${completedChecklist} of ${totalChecklist} checklist items done`}
            >
              <Icon name="task_alt" size={13} />
              <span>
                {completedChecklist}/{totalChecklist}
              </span>
            </div>
          )}

          {card.storyPoints > 0 && (
            <span
              className="font-mono text-[10px] bg-[#171f33] px-1.5 py-0.5 rounded text-[#dae2fd] border border-[#2d3449]"
              title={`${card.storyPoints} Story Points`}
            >
              {card.storyPoints} pts
            </span>
          )}

          {card.comments?.length > 0 && (
            <div className="flex items-center gap-0.5 text-[#908fa0]">
              <Icon name="chat_bubble_outline" size={12} />
              <span>{card.comments.length}</span>
            </div>
          )}
        </div>

        <AvatarGroup users={assignees} max={2} size="xs" />
      </div>
    </div>
  );
}

export default KanbanCard;
