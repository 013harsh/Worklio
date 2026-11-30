import React, { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  closeCardDetail,
  toggleChecklistItem,
  addChecklistItem,
  addComment,
  updateCard,
  updateCardThunk,
  deleteCardThunk,
  completeCardThunk,
} from "../board/boardSlice";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";
import Avatar from "../../components/common/Avatar";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function CardDetailModal() {
  const dispatch = useAppDispatch();
  const { cards, selectedCardId, isDetailModalOpen, columns } = useAppSelector(
    (state) => state.board
  );
  const { members } = useAppSelector((state) => state.rbac);
  const { user: authUser } = useAppSelector((state) => state.auth);

  const [newChecklistText, setNewChecklistText] = useState("");
  const [newCommentText, setNewCommentText] = useState("");

  const card = cards.find((c) => c.id === selectedCardId);

  if (!card) return null;

  // Combine current user + accepted workspace members for assignee selection
  const availablePeople = [
    ...(authUser
      ? [
          {
            id: String(authUser.id),
            userId: String(authUser.id),
            name: authUser.name,
            email: authUser.email,
            initials: (authUser.name || "U").substring(0, 2).toUpperCase(),
            color: "#6366f1",
          },
        ]
      : []),
    ...members
      .filter(
        (m) =>
          m.status === "accepted" &&
          String(m.user_id) !== String(authUser?.id),
      )
      .map((m) => ({
        id: String(m.user_id),
        userId: String(m.user_id),
        name: m.name,
        email: m.email,
        initials: m.initials,
        color: m.color || "#6366f1",
      })),
  ];

  const currentColumn = columns.find((col) => col.id === card.columnId);
  const assignees = (card.assigneeIds || [])
    .map((id) => availablePeople.find((u) => u.id === String(id)))
    .filter(Boolean);

  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    dispatch(
      addChecklistItem({
        cardId: card.id,
        text: newChecklistText.trim(),
      })
    );
    setNewChecklistText("");
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    dispatch(
      addComment({
        cardId: card.id,
        userId: "u1", // Current user
        text: newCommentText.trim(),
      })
    );
    setNewCommentText("");
  };

  const completedChecklistCount =
    card.checklist?.filter((item) => item.completed).length || 0;
  const totalChecklistCount = card.checklist?.length || 0;
  const progressPercent =
    totalChecklistCount > 0
      ? Math.round((completedChecklistCount / totalChecklistCount) * 100)
      : 0;

  return (
    <Modal
      isOpen={isDetailModalOpen}
      onClose={() => dispatch(closeCardDetail())}
      title={
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-[#c0c1ff]">{card.key}</span>
          <span className="text-[#908fa0]">•</span>
          <span className="text-xs font-normal text-[#908fa0]">
            in list <span className="text-white font-medium">{currentColumn?.title}</span>
          </span>
        </div>
      }
      maxWidth="max-w-4xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Main Specifications, Checklist & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card Title */}
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white font-sans leading-snug">
              {card.title}
            </h1>
          </div>

          {/* Blocked banner if blocked */}
          {card.isBlocked && (
            <div className="p-3 rounded-xl bg-[#f43f5e]/10 border border-[#f43f5e]/30 flex items-start gap-2.5 text-[#f43f5e] text-xs">
              <Icon name="warning" size={18} className="flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">CRITICAL BLOCKER:</span> {card.blockerReason}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-[#908fa0]">
              <Icon name="description" size={16} />
              <span>Description & Specs</span>
            </div>
            <div className="bg-[#171f33] border border-[#2d3449] rounded-xl p-4 text-xs sm:text-sm text-[#dae2fd] whitespace-pre-line leading-relaxed font-body">
              {card.description}
            </div>
          </div>

          {/* Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2 text-xs">
              <div className="flex items-center gap-2 font-semibold uppercase tracking-wider text-[#908fa0]">
                <Icon name="checklist" size={16} />
                <span>Migration Checklist ({completedChecklistCount}/{totalChecklistCount})</span>
              </div>
              <span className="font-mono text-[#c0c1ff]">{progressPercent}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-[#171f33] rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#10b981] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Checklist Items */}
            <div className="space-y-1.5 mb-3">
              {card.checklist?.map((item) => (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 p-2 rounded-lg border transition-colors cursor-pointer select-none text-xs ${
                    item.completed
                      ? "bg-[#171f33]/40 border-[#2d3449]/50 text-[#908fa0] line-through"
                      : "bg-[#171f33] border-[#2d3449] text-[#dae2fd] hover:border-[#6366f1]/40"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() =>
                      dispatch(
                        toggleChecklistItem({
                          cardId: card.id,
                          itemId: item.id,
                        })
                      )
                    }
                    className="mt-0.5 rounded border-[#334155] text-[#6366f1] focus:ring-0 bg-[#0b1326] cursor-pointer"
                  />
                  <span>{item.text}</span>
                </label>
              ))}
            </div>

            {/* Add checklist item */}
            <form onSubmit={handleAddChecklist} className="flex gap-2">
              <input
                type="text"
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                placeholder="Add checklist item..."
                className="flex-1 bg-[#171f33] border border-[#2d3449] rounded-lg px-3 py-1.5 text-xs text-[#dae2fd] placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
              />
              <Button type="submit" variant="secondary" size="sm">
                Add
              </Button>
            </form>
          </div>

          {/* Attachments */}
          {card.attachments?.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2 text-xs font-semibold uppercase tracking-wider text-[#908fa0]">
                <Icon name="attach_file" size={16} />
                <span>Attachments ({card.attachments.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {card.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#171f33] border border-[#2d3449] text-xs hover:border-[#6366f1]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-lg bg-[#222a3d] flex items-center justify-center text-[#c0c1ff]">
                        <Icon
                          name={att.type === "pdf" ? "picture_as_pdf" : "image"}
                          size={18}
                        />
                      </div>
                      <div className="truncate">
                        <div className="font-medium text-white truncate">{att.name}</div>
                        <div className="text-[10px] text-[#908fa0]">
                          {att.size} • {att.date}
                        </div>
                      </div>
                    </div>
                    <button className="p-1 text-[#908fa0] hover:text-white" title="Download">
                      <Icon name="download" size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Activity & Comments */}
          <div className="pt-4 border-t border-[#2d3449]">
            <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-[#908fa0]">
              <Icon name="forum" size={16} />
              <span>Discussion & Activity</span>
            </div>

            {/* Existing Comments */}
            <div className="space-y-3 mb-4">
              {card.comments?.map((cmt) => {
                const author = members.find((u) => u.id === cmt.userId);
                return (
                  <div
                    key={cmt.id}
                    className="flex items-start gap-2.5 bg-[#171f33] p-3 rounded-xl border border-[#2d3449]"
                  >
                    <Avatar user={author} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-white">
                          {author?.name || "Team Member"}
                        </span>
                        <span className="text-[10px] text-[#908fa0]">{cmt.timestamp}</span>
                      </div>
                      <p className="text-xs text-[#dae2fd] whitespace-pre-line leading-relaxed">
                        {cmt.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Comment input form */}
            <form onSubmit={handleAddComment} className="flex flex-col gap-2">
              <textarea
                rows={2}
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Write a comment, use @ to mention teammates..."
                className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl p-3 text-xs text-[#dae2fd] placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="primary" size="sm" icon="send">
                  Comment
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Sidebar: Attributes & Metadata */}
        <div className="space-y-4">
          <div className="bg-[#171f33] border border-[#2d3449] rounded-xl p-4 space-y-4">
            {/* Status */}
            <div>
              <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                Status / Column
              </label>
              <select
                value={card.columnId}
                onChange={(e) =>
                  dispatch(
                    updateCardThunk({
                      id: card.id,
                      updates: { columnId: e.target.value },
                    })
                  )
                }
                className="w-full bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#6366f1]"
              >
                {columns.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#171f33]">
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                Priority
              </label>
              <select
                value={card.priority}
                onChange={(e) =>
                  dispatch(
                    updateCardThunk({
                      id: card.id,
                      updates: { priority: e.target.value },
                    })
                  )
                }
                className="w-full bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#6366f1]"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {/* Story Points */}
            <div>
              <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                Story Points
              </label>
              <input
                type="number"
                min={0}
                value={card.storyPoints}
                onChange={(e) =>
                  dispatch(
                    updateCardThunk({
                      id: card.id,
                      updates: { storyPoints: parseInt(e.target.value, 10) || 0 },
                    })
                  )
                }
                className="w-full bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#6366f1]"
              />
            </div>

            {/* Due Window */}
            <div>
              <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                Due Window
              </label>
              <input
                type="date"
                value={card.dueWindow || ""}
                onChange={(e) =>
                  dispatch(
                    updateCardThunk({
                      id: card.id,
                      updates: { dueWindow: e.target.value },
                    })
                  )
                }
                className="w-full bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-[#dae2fd] focus:outline-none focus:border-[#6366f1]"
              />
            </div>

            {/* Assignee (single member) */}
            <div>
              <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                Assignee
              </label>
              {assignees[0] && (
                <div className="flex items-center justify-between gap-2 bg-[#1e293b] px-2.5 py-1.5 rounded-lg mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar user={assignees[0]} size="xs" />
                    <span className="text-xs text-white truncate">
                      {assignees[0].name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        updateCardThunk({
                          id: card.id,
                          updates: { assigneeIds: [] },
                        }),
                      )
                    }
                    className="text-[#908fa0] hover:text-[#f43f5e] text-xs"
                    title="Unassign"
                  >
                    ×
                  </button>
                </div>
              )}
              <select
                value={card.assigneeIds?.[0] ? String(card.assigneeIds[0]) : ""}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  dispatch(
                    updateCardThunk({
                      id: card.id,
                      updates: { assigneeIds: selectedId ? [selectedId] : [] },
                    }),
                  );
                }}
                className="w-full bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-[#dae2fd] focus:outline-none focus:border-[#6366f1]"
              >
                <option value="">Unassigned</option>
                {availablePeople.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Guild / Squad */}
            {card.guild && (
              <div>
                <label className="text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider block mb-1.5">
                  Squad / Guild
                </label>
                <span className="inline-block text-xs text-[#c0c1ff] bg-[#6366f1]/15 px-2.5 py-1 rounded-lg border border-[#6366f1]/30 font-medium">
                  {card.guild}
                </span>
              </div>
            )}

            {/* Complete & Delete Card */}
            <div className="pt-3 border-t border-[#20293d] space-y-2">
              <Button
                variant="secondary"
                className="w-full justify-center !bg-[#10b981]/15 !border-[#10b981]/40 !text-[#10b981] hover:!bg-[#10b981]/25"
                icon="check_circle"
                onClick={() => dispatch(completeCardThunk(card.id))}
              >
                Mark Completed
              </Button>
              <Button
                variant="danger"
                className="w-full justify-center"
                onClick={() => dispatch(deleteCardThunk(card.id))}
              >
                Delete Card
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default CardDetailModal;
