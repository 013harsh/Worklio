const rawApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith("/api")
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : "/api";
const TOKEN_KEY = "worklio_token";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),
  me: () => apiRequest("/auth/me"),
};

export const workspaceApi = {
  getAll: () => apiRequest("/workspaces"),
  getById: (id) => apiRequest(`/workspaces/${id}`),
  create: (payload) =>
    apiRequest("/workspaces", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/workspaces/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/workspaces/${id}`, {
      method: "DELETE",
    }),
  getMembers: (workspaceId) => apiRequest(`/workspaces/${workspaceId}/members`),
  inviteMember: (workspaceId, payload) =>
    apiRequest(`/workspaces/${workspaceId}/members`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateMemberRole: (workspaceId, memberId, role) =>
    apiRequest(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    }),
  removeMember: (workspaceId, memberId) =>
    apiRequest(`/workspaces/${workspaceId}/members/${memberId}`, {
      method: "DELETE",
    }),
  getPendingInvitations: () => apiRequest("/workspaces/invitations/pending"),
  respondToInvitation: (inviteId, action) =>
    apiRequest(`/workspaces/invitations/${inviteId}/respond`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),
};

export const boardApi = {
  getAll: (workspaceId) =>
    apiRequest(workspaceId ? `/boards?workspace_id=${workspaceId}` : "/boards"),
  create: (payload) =>
    apiRequest("/boards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/boards/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/boards/${id}`, {
      method: "DELETE",
    }),
};

export const listApi = {
  getByBoard: (boardId) => apiRequest(`/lists/board/${boardId}`),
  create: (payload) =>
    apiRequest("/lists", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/lists/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/lists/${id}`, {
      method: "DELETE",
    }),
};

export const cardApi = {
  getByList: (listId) => apiRequest(`/cards/list/${listId}`),
  create: (payload) =>
    apiRequest("/cards", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/cards/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  complete: (id) =>
    apiRequest(`/cards/${id}/complete`, {
      method: "POST",
    }),
  getHistory: (boardId) => apiRequest(`/cards/history?board_id=${boardId}`),
  remove: (id) =>
    apiRequest(`/cards/${id}`, {
      method: "DELETE",
    }),
};

export const aiApi = {
  getSummary: ({ workspaceId, question, history } = {}) =>
    apiRequest("/ai/summary", {
      method: "POST",
      body: JSON.stringify({ workspaceId, question, history }),
    }),
};
