import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { createCardThunk } from "./boardSlice";
import { closeNewCardModal, showToast } from "../ui/uiSlice";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";

export function NewCardModal() {
  const dispatch = useAppDispatch();
  const { isNewCardModalOpen, newCardDefaultColumn } = useAppSelector(
    (state) => state.ui
  );
  const { columns } = useAppSelector((state) => state.board);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [columnId, setColumnId] = useState(
    newCardDefaultColumn || columns[0]?.id || "",
  );
  const [priority, setPriority] = useState("Medium");
  const [storyPoints, setStoryPoints] = useState(3);
  const [labels, setLabels] = useState("Backend, Infra");

  useEffect(() => {
    if (isNewCardModalOpen) {
      const validCol =
        columns.find((c) => c.id === newCardDefaultColumn)?.id ||
        columns[0]?.id ||
        "";
      setColumnId(validCol);
    }
  }, [isNewCardModalOpen, newCardDefaultColumn, columns]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const targetCol = columnId || columns[0]?.id;
    if (!targetCol) {
      dispatch(
        showToast({
          message: "Create a column first before adding a card.",
          type: "error",
        }),
      );
      return;
    }
    const res = await dispatch(
      createCardThunk({
        title: title.trim(),
        description: description.trim(),
        columnId: targetCol,
        priority,
        storyPoints: parseInt(storyPoints) || 0,
        labels: labels.split(",").map((s) => s.trim()).filter(Boolean),
      }),
    );

    if (createCardThunk.fulfilled.match(res)) {
      dispatch(showToast({ message: "Card created", type: "success" }));
      setTitle("");
      setDescription("");
      dispatch(closeNewCardModal());
    } else {
      dispatch(
        showToast({
          message: res.payload || "Failed to create card",
          type: "error",
        }),
      );
    }
  };

  return (
    <Modal
      isOpen={isNewCardModalOpen}
      onClose={() => dispatch(closeNewCardModal())}
      title="Create New Card"
      subtitle="Sprint 24: Core Platform Refactor"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
            Card Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Implement WebSocket reconnection strategy"
            className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
              Column
            </label>
            <select
              value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#6366f1]"
            >
              {columns.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#171f33]">
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#6366f1]"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
              Story Points
            </label>
            <input
              type="number"
              value={storyPoints}
              onChange={(e) => setStoryPoints(e.target.value)}
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-[#6366f1]"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
              Labels (comma separated)
            </label>
            <input
              type="text"
              value={labels}
              onChange={(e) => setLabels(e.target.value)}
              placeholder="Backend, Infra"
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#6366f1]"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#908fa0] uppercase tracking-wider block mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Technical details and acceptance criteria..."
            className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl p-3 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-[#2d3449]">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(closeNewCardModal())}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" icon="add">
            Create Card
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default NewCardModal;
