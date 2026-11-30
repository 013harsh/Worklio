import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { workspaceApi } from "../../services/api";

const formatMember = (m) => ({
  id: m.is_owner ? `owner-${m.user_id}` : m.id,
  user_id: m.user_id,
  name: m.name,
  email: m.email,
  rbacRole: m.role,
  status: m.status, // 'pending' | 'accepted' | 'declined'
  is_owner: Boolean(m.is_owner),
  initials: (m.name || m.email || "U").substring(0, 2).toUpperCase(),
  color: "#6366f1",
  squad: m.is_owner ? "Workspace Owner" : "Workspace Member",
});

export const fetchWorkspaceMembers = createAsyncThunk(
  "rbac/fetchMembers",
  async (workspaceId, { rejectWithValue }) => {
    try {
      const data = await workspaceApi.getMembers(workspaceId);
      return (data.members || []).map(formatMember);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const sendWorkspaceInvite = createAsyncThunk(
  "rbac/sendInvite",
  async ({ workspaceId, email, role }, { rejectWithValue }) => {
    try {
      const data = await workspaceApi.inviteMember(workspaceId, { email, role });
      return formatMember(data.member);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const updateWorkspaceMemberRole = createAsyncThunk(
  "rbac/updateRole",
  async ({ workspaceId, memberId, role }, { rejectWithValue }) => {
    try {
      await workspaceApi.updateMemberRole(workspaceId, memberId, role);
      return { memberId, role };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const removeWorkspaceMember = createAsyncThunk(
  "rbac/removeMember",
  async ({ workspaceId, memberId }, { rejectWithValue }) => {
    try {
      await workspaceApi.removeMember(workspaceId, memberId);
      return memberId;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const fetchPendingInvitations = createAsyncThunk(
  "rbac/fetchPendingInvitations",
  async (_, { rejectWithValue }) => {
    try {
      const data = await workspaceApi.getPendingInvitations();
      return data.invitations || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

export const respondToWorkspaceInvite = createAsyncThunk(
  "rbac/respondInvite",
  async ({ inviteId, action }, { rejectWithValue }) => {
    try {
      const data = await workspaceApi.respondToInvitation(inviteId, action);
      return { inviteId, action, invitation: data.invitation };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  },
);

const initialState = {
  members: [],
  pendingInvitations: [],
  loading: false,
  totalSeats: 35,
  usedSeats: 0,
  ssoEnforced: false,
  ssoProvider: "None",
  twoFactorForced: false,
  auditLogs: [],
};

export const rbacSlice = createSlice({
  name: "rbac",
  initialState,
  reducers: {
    inviteMember: (state, action) => {
      const { email, rbacRole, squad } = action.payload;
      state.members.push({
        id: `u-${Date.now()}`,
        name: email.split("@")[0],
        email,
        rbacRole,
        initials: email.substring(0, 2).toUpperCase(),
        color: "#6366f1",
        status: "pending",
        squad: squad || "Workspace Member",
      });
    },
    updateMemberRole: (state, action) => {
      const { memberId, newRole } = action.payload;
      const member = state.members.find((m) => m.id === memberId);
      if (member) member.rbacRole = newRole;
    },
    removeMember: (state, action) => {
      state.members = state.members.filter((m) => m.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkspaceMembers.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWorkspaceMembers.fulfilled, (state, action) => {
        state.loading = false;
        state.members = action.payload;
        state.usedSeats = action.payload.length;
      })
      .addCase(fetchWorkspaceMembers.rejected, (state) => {
        state.loading = false;
      })
      .addCase(sendWorkspaceInvite.fulfilled, (state, action) => {
        const idx = state.members.findIndex((m) => m.id === action.payload.id);
        if (idx !== -1) {
          state.members[idx] = action.payload;
        } else {
          state.members.unshift(action.payload);
        }
        state.usedSeats = state.members.length;
      })
      .addCase(updateWorkspaceMemberRole.fulfilled, (state, action) => {
        const member = state.members.find(
          (m) => m.id === action.payload.memberId,
        );
        if (member) member.rbacRole = action.payload.role;
      })
      .addCase(removeWorkspaceMember.fulfilled, (state, action) => {
        state.members = state.members.filter((m) => m.id !== action.payload);
        state.usedSeats = state.members.length;
      })
      .addCase(fetchPendingInvitations.fulfilled, (state, action) => {
        state.pendingInvitations = action.payload;
      })
      .addCase(respondToWorkspaceInvite.fulfilled, (state, action) => {
        state.pendingInvitations = state.pendingInvitations.filter(
          (inv) => inv.id !== action.payload.inviteId,
        );
      });
  },
});

export const { inviteMember, updateMemberRole, removeMember } = rbacSlice.actions;

export default rbacSlice.reducer;
