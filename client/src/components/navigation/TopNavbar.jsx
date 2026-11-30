import React, { useState, useRef } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  setActiveView,
  toggleMobileMenu,
  toggleAiDrawer,
  openNewCardModal,
  setSelectedWorkspace,
  setSelectedSprint,
  showToast,
} from "../../features/ui/uiSlice";
import {
  setSearchFilter,
  switchWorkspaceThunk,
  createWorkspaceThunk,
  deleteWorkspaceThunk,
  fetchWorkspaceBoardData,
} from "../../features/board/boardSlice";
import Modal from "../common/Modal";
import { logoutUser } from "../../features/auth/authSlice";
import {
  fetchPendingInvitations,
  respondToWorkspaceInvite,
} from "../../features/rbac/rbacSlice";
import Icon from "../common/Icon";

export function TopNavbar() {
  const dispatch = useAppDispatch();
  const searchInputRef = useRef(null);
  const { activeView, selectedWorkspace, selectedSprint } = useAppSelector(
    (state) => state.ui,
  );
  const { filters, workspaces, activeWorkspaceId } = useAppSelector(
    (state) => state.board,
  );
  const { user: authUser } = useAppSelector((state) => state.auth);
  const { pendingInvitations } = useAppSelector((state) => state.rbac);

  const [isWorkspaceMenuOpen, setIsWorkspaceMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [workspaceToDelete, setWorkspaceToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeletingWorkspace, setIsDeletingWorkspace] = useState(false);

  const handleRespondInvite = async (invite, action) => {
    const res = await dispatch(
      respondToWorkspaceInvite({ inviteId: invite.id, action }),
    );
    if (respondToWorkspaceInvite.fulfilled.match(res)) {
      dispatch(
        showToast({
          message:
            action === "accept"
              ? `Joined ${invite.workspace_name}`
              : "Invitation declined",
          type: action === "accept" ? "success" : "info",
        }),
      );
      if (action === "accept") {
        dispatch(fetchWorkspaceBoardData(invite.workspace_id));
        dispatch(setSelectedWorkspace(invite.workspace_name));
      }
    }
  };

  const handleCreateWorkspace = async () => {
    const name = window.prompt("Enter new workspace name:");
    if (!name || !name.trim()) return;
    const res = await dispatch(createWorkspaceThunk({ name: name.trim() }));
    if (createWorkspaceThunk.fulfilled.match(res)) {
      const ws = res.payload.workspace;
      dispatch(setSelectedWorkspace(ws.name));
      dispatch(showToast({ message: `Created ${ws.name}`, type: "success" }));
      setIsWorkspaceMenuOpen(false);
    }
  };

  const handleConfirmDeleteWorkspace = async (e) => {
    e.preventDefault();
    if (!workspaceToDelete) return;
    if (deleteConfirmText.trim() !== workspaceToDelete.name) return;

    setIsDeletingWorkspace(true);
    const res = await dispatch(deleteWorkspaceThunk(workspaceToDelete.id));
    setIsDeletingWorkspace(false);

    if (deleteWorkspaceThunk.fulfilled.match(res)) {
      dispatch(
        showToast({
          message: `Deleted workspace "${workspaceToDelete.name}"`,
          type: "info",
        }),
      );
      setWorkspaceToDelete(null);
      setDeleteConfirmText("");
    } else {
      dispatch(
        showToast({
          message: res.payload || "Failed to delete workspace.",
          type: "error",
        }),
      );
    }
  };

  const tabs = [
    { id: "kanban", label: "Board" },
    { id: "table", label: "Table" },
    { id: "timeline", label: "Timeline" },
    { id: "ai", label: "AI Insights" },
    { id: "analytics", label: "Analytics" },
    { id: "automation", label: "Automation" },
    { id: "history", label: "History" },
  ];

  const currentUser = authUser || {
    name: "User",
    role: "member",
    email: "",
  };
  const initials = (currentUser.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="border-b border-[#20293d] bg-[#0b1326] sticky top-0 z-20 select-none">
      {/* Top Main Bar */}
      <div className="flex items-center justify-between gap-4 px-4 h-14 sm:px-6">
        {/* Left: Workspace & Sprint Dropdowns */}
        <div className="flex items-center gap-2 text-sm sm:gap-3">
          {/* Mobile hamburger */}
          <button
            onClick={() => dispatch(toggleMobileMenu())}
            className="md:hidden p-1.5 rounded-lg text-[#908fa0] hover:text-white hover:bg-[#171f33]"
          >
            <Icon name="menu" size={20} />
          </button>

          {/* Workspace Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setIsWorkspaceMenuOpen(!isWorkspaceMenuOpen);
              }}
              className="flex items-center gap-1.5 font-semibold text-white hover:text-[#c0c1ff] transition-colors py-1"
            >
              <span className="truncate max-w-[150px] sm:max-w-none">
                {workspaces.find((w) => w.id === activeWorkspaceId)?.name ||
                  selectedWorkspace}
              </span>
              <Icon
                name="keyboard_arrow_down"
                size={18}
                className="text-[#908fa0]"
              />
            </button>

            {isWorkspaceMenuOpen && (
              <div className="absolute left-0 top-9 w-60 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-semibold text-[#908fa0] uppercase tracking-wider">
                  Select Workspace
                </div>
                {workspaces.map((ws) => (
                  <div
                    key={ws.id}
                    className={`group w-full px-3 py-2 text-xs transition-colors flex items-center justify-between gap-2 ${
                      activeWorkspaceId === ws.id ||
                      selectedWorkspace === ws.name
                        ? "bg-[#6366f1]/20 text-[#c0c1ff] font-semibold"
                        : "text-[#dae2fd] hover:bg-[#171f33]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(switchWorkspaceThunk(ws));
                        dispatch(setSelectedWorkspace(ws.name));
                        dispatch(
                          showToast({
                            message: `Switched to ${ws.name}`,
                            type: "info",
                          }),
                        );
                        setIsWorkspaceMenuOpen(false);
                      }}
                      className="flex-1 text-left truncate flex items-center justify-between gap-1.5"
                    >
                      <span className="truncate">{ws.name}</span>
                      {(activeWorkspaceId === ws.id ||
                        selectedWorkspace === ws.name) && (
                        <Icon
                          name="check"
                          size={16}
                          className="text-[#6366f1] flex-shrink-0"
                        />
                      )}
                    </button>

                    {ws.owner_id === currentUser.id && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsWorkspaceMenuOpen(false);
                          setDeleteConfirmText("");
                          setWorkspaceToDelete(ws);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#908fa0] hover:text-[#f43f5e] hover:bg-[#f43f5e]/10 transition-all flex-shrink-0"
                        title={`Delete ${ws.name}`}
                      >
                        <Icon name="delete" size={14} />
                      </button>
                    )}
                  </div>
                ))}
                <div className="mt-1 pt-1 border-t border-[#20293d]">
                  <button
                    onClick={handleCreateWorkspace}
                    className="w-full text-left px-3 py-2 text-xs text-[#c0c1ff] hover:bg-[#171f33] flex items-center gap-1.5 font-medium"
                  >
                    <Icon name="add" size={15} />
                    <span>New Workspace</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Bar */}
        <div className="flex-1 hidden max-w-md md:block">
          <div className="relative">
            <Icon
              name="search"
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#908fa0]"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={filters.search}
              onChange={(e) => dispatch(setSearchFilter(e.target.value))}
              placeholder="Search issues, tasks, or cycles..."
              className="w-full bg-[#131b2e] border border-[#20293d] rounded-xl pl-9 pr-14 py-2 text-xs text-[#dae2fd] placeholder-[#6b7280] focus:outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1]/50 transition-all"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] text-[#908fa0] bg-[#1e293b] px-1.5 py-0.5 rounded border border-[#334155] font-mono select-none">
              <span>⌘</span>
              <span>K</span>
            </div>
          </div>
        </div>

        {/* Right: AI Summary Button, Notification Bell, User Avatar */}
        <div className="flex items-center gap-3">
          {/* AI Summary Button */}
          <button
            onClick={() => dispatch(toggleAiDrawer())}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#8083ff]/20 hover:bg-[#8083ff]/30 border border-[#8083ff]/40 text-[#c0c1ff] text-xs font-semibold shadow-sm transition-all active:scale-[0.98]"
          >
            <Icon name="auto_awesome" size={15} className="text-[#c0c1ff]" />
            <span>AI Summary</span>
          </button>

          {/* Notification Bell & Workspace Invitations */}
          <div className="relative">
            <button
              onClick={() => {
                const next = !isNotifOpen;
                setIsNotifOpen(next);
                if (next) dispatch(fetchPendingInvitations());
              }}
              className="relative p-2 rounded-xl text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
              title="Workspace Invitations"
            >
              <Icon name="notifications" size={19} />
              {pendingInvitations.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6366f1] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-[#0b1326]">
                  {pendingInvitations.length}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 top-10 w-80 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-2 z-30">
                <div className="px-3 py-1.5 border-b border-[#20293d] flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">
                    Workspace Invitations
                  </span>
                  <span className="text-[10px] text-[#908fa0]">
                    {pendingInvitations.length} pending
                  </span>
                </div>

                {pendingInvitations.length === 0 ? (
                  <div className="px-3 py-4 text-xs text-[#908fa0] text-center">
                    No pending invitations
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#20293d]">
                    {pendingInvitations.map((inv) => (
                      <div key={inv.id} className="px-3 py-2.5 space-y-2">
                        <div className="text-xs text-[#dae2fd]">
                          <span className="font-semibold text-white">
                            {inv.inviter_name || inv.inviter_email}
                          </span>{" "}
                          invited you to{" "}
                          <span className="font-semibold text-[#c0c1ff]">
                            {inv.workspace_name}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#908fa0]">
                          Role: {inv.role}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleRespondInvite(inv, "accept")}
                            className="px-2.5 py-1 rounded-lg bg-[#6366f1] hover:bg-[#5558e6] text-white text-[11px] font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleRespondInvite(inv, "decline")}
                            className="px-2.5 py-1 rounded-lg bg-[#1e293b] hover:bg-[#334155] text-[#dae2fd] text-[11px]"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* User Profile & Logout */}
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="w-8 h-8 rounded-full bg-[#6366f1] text-white text-xs font-bold flex items-center justify-center ring-2 ring-[#20293d] hover:ring-[#6366f1] transition-all"
              title={`${currentUser.name} (${currentUser.role})`}
            >
              {initials}
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 top-10 w-56 bg-[#131b2e] border border-[#2d3449] rounded-xl shadow-modal py-2 z-30">
                <div className="px-3 py-2 border-b border-[#20293d]">
                  <div className="text-xs font-semibold text-white truncate">
                    {currentUser.name}
                  </div>
                  <div className="text-[11px] text-[#908fa0] truncate">
                    {currentUser.email}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    dispatch(logoutUser());
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#fda4af] hover:bg-[#171f33] flex items-center gap-2"
                >
                  <Icon name="logout" size={15} />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Bar: Tabs (Left) and Actions (Right) */}
      <div className="h-12 px-4 sm:px-6 flex items-center justify-between border-t border-[#1e273d] bg-[#0c1428]">
        {/* Navigation Tabs */}
        <nav className="flex items-center h-full gap-1 overflow-x-auto sm:gap-2 no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => dispatch(setActiveView(tab.id))}
                className={`relative h-full px-3 sm:px-4 text-xs font-medium transition-colors flex items-center whitespace-nowrap ${
                  isActive
                    ? "text-white font-semibold"
                    : "text-[#908fa0] hover:text-[#dae2fd]"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c0c1ff] rounded-t-full shadow-[0_0_8px_rgba(192,193,255,0.6)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Filter, Sort, + New Issue */}
        <div className="flex items-center flex-shrink-0 gap-2 sm:gap-3">
          <button
            onClick={() =>
              dispatch(
                showToast({ message: "Filters drawer toggled", type: "info" }),
              )
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          >
            <Icon name="tune" size={16} />
            <span className="hidden sm:inline">Filter</span>
          </button>

          <button
            onClick={() =>
              dispatch(
                showToast({ message: "Sort menu toggled", type: "info" }),
              )
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#908fa0] hover:text-white hover:bg-[#171f33] transition-colors"
          >
            <Icon name="sort" size={16} />
            <span className="hidden sm:inline">Sort</span>
          </button>

          <button
            onClick={() => dispatch(openNewCardModal())}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#c0c1ff] hover:bg-[#d5d5ff] text-[#0d0096] text-xs font-bold shadow-sm transition-all active:scale-[0.98]"
          >
            <Icon name="add" size={16} className="font-bold" />
            <span>New Issue</span>
          </button>
        </div>
      </div>

      {/* Delete Workspace Checkpoint Modal */}
      <Modal
        isOpen={Boolean(workspaceToDelete)}
        onClose={() => {
          setWorkspaceToDelete(null);
          setDeleteConfirmText("");
        }}
        title="Delete Workspace"
        subtitle="This action cannot be undone"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmDeleteWorkspace} className="space-y-4">
          <div className="p-3 rounded-xl bg-[#f43f5e]/10 border border-[#f43f5e]/30 text-xs text-[#fda4af] leading-relaxed">
            Deleting{" "}
            <span className="font-bold text-white">
              {workspaceToDelete?.name}
            </span>{" "}
            will permanently remove this workspace and all boards, lists, cards,
            and members inside it from the database.
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#908fa0] uppercase tracking-wider mb-1.5">
              Type <span className="text-white">{workspaceToDelete?.name}</span>{" "}
              to confirm
            </label>
            <input
              type="text"
              required
              autoFocus
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder={workspaceToDelete?.name || ""}
              className="w-full bg-[#0b1326] border border-[#2d3449] rounded-xl px-3.5 py-2 text-xs text-white placeholder-[#6b7280] focus:outline-none focus:border-[#f43f5e]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setWorkspaceToDelete(null);
                setDeleteConfirmText("");
              }}
              className="px-4 py-2 rounded-xl bg-[#1e293b] hover:bg-[#334155] text-xs font-medium text-[#dae2fd]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isDeletingWorkspace ||
                deleteConfirmText.trim() !== workspaceToDelete?.name
              }
              className="px-4 py-2 rounded-xl bg-[#f43f5e] hover:bg-[#e11d48] disabled:opacity-40 text-xs font-bold text-white transition-all"
            >
              {isDeletingWorkspace ? "Deleting..." : "Delete Workspace"}
            </button>
          </div>
        </form>
      </Modal>
    </header>
  );
}

export default TopNavbar;
