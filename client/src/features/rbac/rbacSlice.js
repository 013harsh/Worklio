import { createSlice } from "@reduxjs/toolkit";
import { INITIAL_USERS } from "../../data/initialData";

const initialState = {
  members: INITIAL_USERS,
  totalSeats: 35,
  usedSeats: 28,
  ssoEnforced: true,
  ssoProvider: "Okta SAML 2.0",
  twoFactorForced: true,
  auditLogs: [
    {
      id: "log-1",
      actor: "Alex Rivera",
      action: "Enforced MFA on Workspace",
      target: "Policy: Strict 2FA",
      timestamp: "2 hours ago",
      ip: "192.168.1.104",
    },
    {
      id: "log-2",
      actor: "Sarah Chen",
      action: "Created Database Replica Pool",
      target: "DB: PgBouncer v16",
      timestamp: "5 hours ago",
      ip: "10.0.4.12",
    },
    {
      id: "log-3",
      actor: "Marcus Vance",
      action: "Updated SAML Certificate",
      target: "SSO: Okta IdP",
      timestamp: "Yesterday",
      ip: "172.16.0.8",
    },
  ],
};

export const rbacSlice = createSlice({
  name: "rbac",
  initialState,
  reducers: {
    inviteMember: (state, action) => {
      const { email, rbacRole, squad } = action.payload;
      const newMember = {
        id: `u-${Date.now()}`,
        name: email.split("@")[0].replace(".", " ").toUpperCase(),
        email,
        role: rbacRole,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces`,
        initials: email.substring(0, 2).toUpperCase(),
        color: "#6366f1",
        status: "invited",
        rbacRole,
        squad: squad || "Core Platform Squad",
      };
      state.members.push(newMember);
      state.usedSeats = Math.min(state.usedSeats + 1, state.totalSeats);
      state.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actor: "Alex Rivera",
        action: `Invited ${email}`,
        target: `Role: ${rbacRole}`,
        timestamp: "Just now",
        ip: "192.168.1.104",
      });
    },
    updateMemberRole: (state, action) => {
      const { memberId, newRole } = action.payload;
      const member = state.members.find((m) => m.id === memberId);
      if (member) {
        const oldRole = member.rbacRole;
        member.rbacRole = newRole;
        state.auditLogs.unshift({
          id: `log-${Date.now()}`,
          actor: "Alex Rivera",
          action: `Changed ${member.name} role`,
          target: `${oldRole} → ${newRole}`,
          timestamp: "Just now",
          ip: "192.168.1.104",
        });
      }
    },
    removeMember: (state, action) => {
      state.members = state.members.filter((m) => m.id !== action.payload);
      state.usedSeats = Math.max(state.usedSeats - 1, 0);
    },
  },
});

export const { inviteMember, updateMemberRole, removeMember } = rbacSlice.actions;

export default rbacSlice.reducer;
