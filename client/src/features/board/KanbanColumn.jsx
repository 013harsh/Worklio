import React, { useState } from "react";
import { useAppDispatch } from "../../app/hooks";
import { moveCardThunk } from "./boardSlice";
import { openNewCardModal, showToast } from "../ui/uiSlice";
import KanbanCard from "./KanbanCard";
import Icon from "../../components/common/Icon";

export function KanbanColumn({ column, cards = [] }) {
  const dispatch = useAppDispatch();
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const cardId = e.dataTransfer.getData("text/plain");
    if (cardId) {
      dispatch(
        moveCardThunk({
          cardId,
          targetColumnId: column.id,
        })
      );
      dispatch(
        showToast({
          message: `Moved card to ${column.title}`,
          type: "success",
        })
      );
    }
  };

  const handleDragStart = (e, cardId) => {
    e.dataTransfer.setData("text/plain", cardId);
  };

  const isWipExceeded =
    column.wipLimit !== null && cards.length > column.wipLimit;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-80 sm:w-88 flex-shrink-0 bg-[#131b2e] border rounded-2xl p-3 transition-all duration-200 ${
        isDragOver
          ? "border-[#6366f1] bg-[#171f33] ring-2 ring-[#6366f1]/40 shadow-card-hover"
          : "border-[#20293d]"
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-[#20293d]">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full ring-2 ring-[#131b2e]"
            style={{ backgroundColor: column.color || "#6366f1" }}
          />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white font-sans">
            {column.title}
          </h3>
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-mono font-medium ${
              isWipExceeded
                ? "bg-[#f43f5e]/20 text-[#f43f5e] border border-[#f43f5e]/40"
                : "bg-[#1e293b] text-[#908fa0] border border-[#334155]"
            }`}
          >
            {cards.length}
            {column.wipLimit ? ` / ${column.wipLimit}` : ""}
          </span>
        </div>

        <button
          onClick={() => dispatch(openNewCardModal(column.id))}
          className="p-1 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#1e293b] transition-colors"
          title={`Add card to ${column.title}`}
        >
          <Icon name="add" size={18} />
        </button>
      </div>

      {/* Cards Scroll Container */}
      <div className="flex-1 overflow-y-auto space-y-2.5 min-h-[300px] max-h-[calc(100vh-280px)] pr-1">
        {cards.map((card) => (
          <KanbanCard
            key={card.id}
            card={card}
            onDragStart={handleDragStart}
          />
        ))}

        {cards.length === 0 && (
          <div
            className={`h-32 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-xs transition-colors ${
              isDragOver
                ? "border-[#6366f1] bg-[#6366f1]/10 text-[#c0c1ff]"
                : "border-[#20293d] text-[#908fa0]"
            }`}
          >
            <Icon name="inbox" size={24} className="mb-1 opacity-60" />
            <span>Drop cards here</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default KanbanColumn;
