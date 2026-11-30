import React from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setActiveView } from "../ui/uiSlice";
import { toggleStarBoard } from "../board/boardSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Icon from "../../components/common/Icon";

export function WorkspaceDashboard() {
  const dispatch = useAppDispatch();
  const { boards, workspaces, activeWorkspaceId, columns, cards } =
    useAppSelector((state) => state.board);
  const { user: authUser } = useAppSelector((state) => state.auth);
  const { members } = useAppSelector((state) => state.rbac);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const workspaceName = activeWorkspace?.name || "Workspace";
  const firstName = (authUser?.name || "there").split(" ")[0];
  const doneColumnIds = columns
    .filter((c) => /done|complete/i.test(c.title))
    .map((c) => c.id);
  const completedCount = cards.filter((c) =>
    doneColumnIds.includes(c.columnId),
  ).length;
  const activeMembersCount =
    1 + members.filter((m) => m.status === "accepted").length;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8">
      {/* Welcome Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#171f33] via-[#1e293b] to-[#131b2e] border border-[#2d3449] p-6 sm:p-8 shadow-card overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Active Workspace</span>
            <span>•</span>
            <span>{workspaceName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-sans tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-[#dae2fd] leading-relaxed">
            You have{" "}
            <span className="font-bold text-[#10b981]">
              {cards.length} {cards.length === 1 ? "card" : "cards"}
            </span>{" "}
            across{" "}
            <span className="font-bold text-[#c0c1ff]">
              {columns.length} {columns.length === 1 ? "list" : "lists"}
            </span>{" "}
            ({completedCount} completed) and{" "}
            <span className="font-bold text-white">
              {activeMembersCount}{" "}
              {activeMembersCount === 1 ? "member" : "members"}
            </span>{" "}
            in this workspace.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <Button
              variant="primary"
              size="md"
              icon="view_kanban"
              onClick={() => dispatch(setActiveView("kanban"))}
            >
              Open Active Board
            </Button>
            <Button
              variant="secondary"
              size="md"
              icon="auto_awesome"
              onClick={() => dispatch(setActiveView("ai"))}
            >
              AI Telemetry Synthesis
            </Button>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-[#6366f1]/15 to-transparent pointer-events-none" />
      </div>

      {/* Starred Boards Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon name="star" size={20} className="text-[#f59e0b]" />
            <h2 className="text-base font-bold text-white font-sans">
              Starred Boards
            </h2>
          </div>
          <span className="text-xs text-[#908fa0]">
            {boards.filter((b) => b.isStarred).length} pinned boards
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {boards
            .filter((b) => b.isStarred)
            .map((board) => (
              <div
                key={board.id}
                onClick={() => dispatch(setActiveView("kanban"))}
                className="group relative bg-[#131b2e] hover:bg-[#171f33] border border-[#2d3449] hover:border-[#6366f1]/50 rounded-2xl p-5 shadow-card hover:shadow-card-hover cursor-pointer transition-all duration-150 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-[#c0c1ff] bg-[#1e293b] px-2 py-0.5 rounded border border-[#334155]">
                      {board.key}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        dispatch(toggleStarBoard(board.id));
                      }}
                      className="text-[#f59e0b] p-1"
                    >
                      <Icon name="star" size={16} />
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white font-sans group-hover:text-[#c0c1ff] transition-colors mb-1.5">
                    {board.title}
                  </h3>
                  <p className="text-xs text-[#908fa0] line-clamp-2 leading-relaxed">
                    {board.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#2d3449] flex items-center justify-between text-xs">
                  <Badge variant="indigo" size="xs">
                    {board.badge}
                  </Badge>
                  <span className="text-[11px] text-[#908fa0] font-mono">
                    {board.cardsCount} cards
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Recent Boards List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white font-sans">
            Recent Workspaces
          </h2>
        </div>

        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl divide-y divide-[#2d3449] overflow-hidden">
          {boards.map((board) => (
            <div
              key={board.id}
              onClick={() => dispatch(setActiveView("kanban"))}
              className="flex items-center justify-between p-4 hover:bg-[#171f33] cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#1e293b] border border-[#334155] flex items-center justify-center font-mono font-bold text-sm text-[#c0c1ff]">
                  {board.key.substring(0, 2)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">
                    {board.title}
                  </div>
                  <div className="text-xs text-[#908fa0]">{board.description}</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs text-[#10b981] font-medium hidden sm:inline">
                  {board.velocity}
                </span>
                <Icon name="chevron_right" size={18} className="text-[#908fa0]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WorkspaceDashboard;
