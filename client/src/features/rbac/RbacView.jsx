import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  fetchWorkspaceMembers,
  sendWorkspaceInvite,
  updateWorkspaceMemberRole,
  removeWorkspaceMember,
} from "./rbacSlice";
import { showToast } from "../ui/uiSlice";
import Badge from "../../components/common/Badge";
import Button from "../../components/common/Button";
import Avatar from "../../components/common/Avatar";
import Icon from "../../components/common/Icon";

export function RbacView() {
  const dispatch = useAppDispatch();
  const { members, totalSeats, usedSeats, ssoEnforced, ssoProvider, auditLogs } =
    useAppSelector((state) => state.rbac);
  const { activeWorkspaceId, workspaces } = useAppSelector(
    (state) => state.board,
  );
  const { user: authUser } = useAppSelector((state) => state.auth);
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const isWorkspaceOwner = activeWorkspace?.owner_id === authUser?.id;

  const handleRemoveMember = async (member) => {
    if (!activeWorkspaceId) return;
    if (!window.confirm(`Remove ${member.name} (${member.email}) from this workspace?`)) {
      return;
    }
    const res = await dispatch(
      removeWorkspaceMember({
        workspaceId: activeWorkspaceId,
        memberId: member.id,
      }),
    );
    if (removeWorkspaceMember.fulfilled.match(res)) {
      dispatch(
        showToast({
          message: `Removed ${member.name} from workspace`,
          type: "info",
        }),
      );
    } else {
      dispatch(
        showToast({
          message: res.payload || "Failed to remove member.",
          type: "error",
        }),
      );
    }
  };

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Standard Contributor");
  const [searchMember, setSearchMember] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  useEffect(() => {
    if (activeWorkspaceId) {
      dispatch(fetchWorkspaceMembers(activeWorkspaceId));
    }
  }, [dispatch, activeWorkspaceId]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeWorkspaceId) return;

    const res = await dispatch(
      sendWorkspaceInvite({
        workspaceId: activeWorkspaceId,
        email: inviteEmail.trim(),
        role: inviteRole,
      }),
    );

    if (sendWorkspaceInvite.fulfilled.match(res)) {
      dispatch(
        showToast({
          message: `Invitation sent to ${inviteEmail.trim()}`,
          type: "success",
        }),
      );
      setInviteEmail("");
    } else {
      dispatch(
        showToast({
          message: res.payload || "Could not send invitation.",
          type: "error",
        }),
      );
    }
  };

  const filteredMembers = members.filter((m) => {
    if (searchMember) {
      const q = searchMember.toLowerCase();
      if (!m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q)) {
        return false;
      }
    }
    if (roleFilter !== "All" && m.rbacRole !== roleFilter) {
      return false;
    }
    return true;
  });

  const exportAuditCsv = () => {
    const headers = "Actor,Action,Target,Timestamp,IP\n";
    const rows = auditLogs
      .map((l) => `"${l.actor}","${l.action}","${l.target}","${l.timestamp}","${l.ip}"`)
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rbac_audit_logs_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
      {/* Header & Seat Metrics (Screen 8) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2d3449] pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#c0c1ff]">
            <span>Workspace Settings</span>
            <span>•</span>
            <span>Access Governance & RBAC</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-sans mt-1">
            Team & Role-Based Access Control
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" icon="history" onClick={exportAuditCsv}>
            Export Audit CSV
          </Button>
        </div>
      </div>

      {/* Diagnostic Seat Counters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Seats */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
            <span>TOTAL SEATS POOL</span>
            <Icon name="group" size={18} className="text-[#6366f1]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-white font-mono">
              {usedSeats}
            </span>
            <span className="text-xs font-mono text-[#908fa0]">/ {totalSeats} pool</span>
          </div>
          <div className="text-[11px] text-[#10b981] mt-1">
            {totalSeats - usedSeats} seats available
          </div>
        </div>

        {/* Owners / Admin */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
            <span>OWNERS / ADMIN</span>
            <Icon name="shield_person" size={18} className="text-[#c0c1ff]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {
              members.filter(
                (m) => m.is_owner || m.rbacRole === "Workspace Admin",
              ).length
            }
          </div>
          <div className="text-[11px] text-[#908fa0] mt-1">
            Billing & API root access
          </div>
        </div>

        {/* Core Contributors */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
            <span>CORE MEMBERS</span>
            <Icon name="engineering" size={18} className="text-[#10b981]" />
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {
              members.filter(
                (m) => !m.is_owner && m.rbacRole !== "Workspace Admin",
              ).length
            }
          </div>
          <div className="text-[11px] text-[#908fa0] mt-1">
            Full edit on sprints & cards
          </div>
        </div>

        {/* SSO Enforcement */}
        <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between text-xs text-[#908fa0] mb-1">
            <span>SSO ENFORCEMENT</span>
            <Icon name="lock" size={18} className="text-[#f59e0b]" />
          </div>
          <div className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            {ssoProvider}
          </div>
          <div className="text-[11px] text-[#10b981] mt-1">
            2FA strictly forced
          </div>
        </div>
      </div>

      {/* Invite Member Box */}
      <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl p-5 shadow-card">
        <h3 className="text-sm font-bold text-white font-sans mb-3 flex items-center gap-2">
          <Icon name="person_add" size={18} className="text-[#6366f1]" />
          <span>Invite Team Member</span>
        </h3>
        <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="colleague@acme.dev"
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3.5 py-2 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
            />
          </div>

          <div>
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full bg-[#171f33] border border-[#2d3449] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#6366f1]"
            >
              <option value="Workspace Admin">Workspace Admin</option>
              <option value="Standard Contributor">Standard Contributor</option>
              <option value="Read-Only Observer">Read-Only Observer</option>
              <option value="External Partner">External Partner</option>
            </select>
          </div>

          <div>
            <Button type="submit" variant="primary" size="md" className="w-full" icon="send">
              Send Invite
            </Button>
          </div>
        </form>
      </div>

      {/* Member Directory */}
      <div className="bg-[#131b2e] border border-[#2d3449] rounded-2xl overflow-hidden shadow-card">
        <div className="p-4 border-b border-[#2d3449] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white font-sans">
              Member Directory ({members.length})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              placeholder="Search by name, email..."
              className="bg-[#171f33] border border-[#2d3449] rounded-lg px-3 py-1.5 text-xs text-white placeholder-[#908fa0] focus:outline-none focus:border-[#6366f1]"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-[#171f33] border border-[#2d3449] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#6366f1]"
            >
              <option value="All">All Roles</option>
              <option value="Workspace Admin">Workspace Admin</option>
              <option value="Standard Contributor">Standard Contributor</option>
              <option value="Read-Only Observer">Read-Only Observer</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-[#2d3449]">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-4 hover:bg-[#171f33] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Avatar user={member} size="md" showStatus={true} />
                <div>
                  <div className="text-xs font-semibold text-white flex items-center gap-2">
                    <span>{member.name}</span>
                    {member.is_owner && (
                      <span className="text-[10px] bg-[#6366f1]/20 text-[#c0c1ff] px-1.5 py-0.2 rounded border border-[#6366f1]/30">
                        Owner
                      </span>
                    )}
                    {(member.status === "pending" || member.status === "invited") && (
                      <span className="text-[10px] bg-[#f59e0b]/20 text-[#f59e0b] px-1.5 py-0.2 rounded border border-[#f59e0b]/30">
                        Pending
                      </span>
                    )}
                    {!member.is_owner && member.status === "accepted" && (
                      <span className="text-[10px] bg-[#10b981]/20 text-[#10b981] px-1.5 py-0.2 rounded border border-[#10b981]/30">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#908fa0]">{member.email}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={member.rbacRole}
                  disabled={member.is_owner || !isWorkspaceOwner}
                  onChange={(e) =>
                    dispatch(
                      updateWorkspaceMemberRole({
                        workspaceId: activeWorkspaceId,
                        memberId: member.id,
                        role: e.target.value,
                      }),
                    )
                  }
                  className="bg-[#1e293b] border border-[#334155] rounded-lg px-2.5 py-1 text-xs text-[#dae2fd] disabled:opacity-60 focus:outline-none focus:border-[#6366f1]"
                >
                  <option value="Workspace Admin">Workspace Admin</option>
                  <option value="Standard Contributor">Standard Contributor</option>
                  <option value="Read-Only Observer">Read-Only Observer</option>
                  <option value="External Partner">External Partner</option>
                </select>

                {!member.is_owner && isWorkspaceOwner && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(member)}
                    className="p-1.5 rounded-lg text-[#908fa0] hover:text-[#f43f5e] hover:bg-[#f43f5e]/10 transition-colors"
                    title={`Remove ${member.name}`}
                  >
                    <Icon name="delete" size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RbacView;
