# Master Design Record (MDR) & Product Specification
## Worklio — Real-Time Kanban & Workspace Platform

* **Document Version:** 2.0.0  
* **Source Stitch Project ID:** `13697295770880694840`  
* **Design System Reference:** *Kinetic Slate* (Dark Mode / High Velocity)  
* **Last Updated:** November 30, 2026  
* **Status:** Implemented (Full-Stack React + Express + PostgreSQL + Socket.IO)

---

## 1. Executive Summary & Tech Stack

**Worklio** is a multi-user, real-time Agile project management platform featuring isolated workspaces, persistent Kanban boards, single-assignee task tracking, completed-card archiving, role-based workspace invitations, and live Socket.IO synchronization across connected clients.

### Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router (`react-router-dom`), Redux Toolkit, React Redux, Tailwind CSS, `socket.io-client` |
| **Backend** | Node.js, Express 5, `pg` (PostgreSQL Pool), `socket.io`, `jsonwebtoken`, `bcrypt`, `joi`, `cors`, `cookie-parser` |
| **Database** | PostgreSQL (primary relational store for `users`, `workspaces`, `workspace_members`, `boards`, `lists`, `cards`); optional MongoDB (`mongoose`) connection in `server.js` |
| **Real-Time** | Socket.IO rooms (`workspace:<id>`, `user:<id>`) proxied via Vite (`/socket.io`) |

---

## 2. Design System (*Kinetic Slate*)

| Attribute | Specification |
| :--- | :--- |
| **Theme / Mode** | Dark-Mode Minimal Utilitarianism |
| **Canvas Background** | `#0B1326` (Canvas Root) / `#060E20` (Sidebar Frame) |
| **Surface Level 1** | `#131B2E` / `#171F33` (Columns, cards, modals, dropdowns) |
| **Surface Level 2** | `#1E293B` / `#2D3449` (Inputs, raised cards, borders) |
| **Brand Primary Accent** | `#6366F1` (Electric Indigo) / `#C0C1FF` (Surface Tint) |
| **Semantic Success** | `#10B981` (Emerald — Completed state, Active status) |
| **Semantic Warning** | `#F59E0B` (Amber — Pending invites, In Progress) |
| **Semantic Critical** | `#F43F5E` (Rose — Delete actions, Errors) |
| **Typography** | **Plus Jakarta Sans** (headings), **Inter** (body), **JetBrains Mono** (keys like `WRK-9`, counters) |

---

## 3. Implemented Modules & Features

### Module 1: Authentication (`AuthView.jsx`, `authSlice.js`)
* **Sign In & Registration:** Email/password authentication with `bcrypt` password hashing and Joi input validation (`validateMiddleware.js`).
* **Session Persistence:** JWT issued in both `httpOnly` cookie (`token`) and `Authorization: Bearer <token>` (`localStorage` key `worklio_token`), verified on startup via `GET /api/auth/me`.
* **Account Status Enforcement:** Suspended accounts are blocked with `403` during login and middleware verification.

### Module 2: Workspaces & Isolation (`TopNavbar.jsx`, `boardSlice.js`)
* **Multi-Workspace Switcher:** Users can create workspaces, switch between owned/shared workspaces, and persist their active workspace across refreshes (`localStorage` key `worklio_active_workspace_id`).
* **Per-Workspace Isolation:** Boards are scoped to `workspace_id`, ensuring each workspace maintains its own boards, lists, cards, and completed history.
* **Delete Workspace Checkpoint:** Owned workspaces include a delete option guarded by a confirmation modal requiring the user to type the exact workspace name before cascading deletion in PostgreSQL.

### Module 3: Kanban Board, Lists & Cards (`KanbanView.jsx`, `KanbanColumn.jsx`, `KanbanCard.jsx`, `NewCardModal.jsx`)
* **Auto-Scaffolded Lists:** New workspace boards initialize with `To Do`, `In Progress`, and `Done` columns while keeping cards blank (`[]`) until created.
* **List & Card CRUD:** Create custom columns (`New Column`), create cards (`New Issue`), drag-and-drop or quick-advance cards across columns, and permanently delete cards.
* **Single-Assignee & Metadata:** Each card displays its issue key (`WRK-<id>`), priority badge, labels, story points, and a single assigned member's avatar + name.

### Module 4: Card Detail Modal (`CardDetailModal.jsx`)
* **Persisted Attributes:** Edit Status/Column, Priority (`Critical`, `High`, `Medium`, `Low`), Story Points, Due Window (`date` picker), and single **Assignee** (`Unassigned` or one workspace member) — all persisted to PostgreSQL via `PUT /api/cards/:id`.
* **Actions:** **Mark Completed** (archives card to History) and **Delete Card** (removes card from PostgreSQL).

### Module 5: Completed History (`HistoryView.jsx`)
* **Completed Button:** Cards in the **Done** column display a **Completed** button (and **Mark Completed** in the detail modal).
* **Archive Without Deletion:** Marking a card completed sets `is_completed = TRUE`, `completed_at`, and `completed_by` in PostgreSQL, removing it from the active board and recording it under the **History** tab.

### Module 6: Team, RBAC & Invitations (`RbacView.jsx`, `rbacSlice.js`, `TopNavbar.jsx`)
* **Registered Users Only:** Inviting by email verifies the user exists in PostgreSQL `users` (`404` if not found, `400` if self, `409` if already invited/member).
* **Invitation Inbox:** Invited users receive a live notification badge on the bell icon in `TopNavbar.jsx` and can **Accept** or **Decline** from the **Workspace Invitations** popover.
* **Mutual Member Directory:** Displays both the workspace **Owner** (`is_owner: true`) and invited/accepted members to all members of the workspace, with live seat counters, role updates, and owner-only **Remove Member**.

### Module 7: Navigation, URL Routing, Live Views & Real-Time Sync
* **URL-Based Routing (`src/routes/AppRoutes.jsx`, `main.jsx`, `App.jsx`):** Uses `<BrowserRouter>` and dedicated `<AppRoutes />` (`VIEW_PATHS` / `PATH_TO_VIEW`) to map workspace views directly to clean URL paths (`/board`, `/table`, `/timeline`, `/ai`, `/analytics`, `/automation`, `/dashboard`, `/history`, `/rbac`), keeping Redux `activeView` and `localStorage` (`worklio_active_view`) synchronized with browser navigation and refreshes.
* **Streamlined Navigation (`TopNavbar.jsx`):** Displays workspace tabs (`Board`, `Table`, `Timeline`, `AI Insights`, `Analytics`, `Automation`, `History`), with the legacy Calendar section removed.
* **Live Table & Analytics (`CardTable.jsx`, `AnalyticsView.jsx`):** Computes real-time completion percentages, story points, critical card counts, Cumulative Flow Distribution (CFD), per-column breakdowns, and CSV export directly from live workspace cards.
* **Live Timeline & Gantt (`TimelineView.jsx`):** Renders a horizontal `D1`–`D14` Gantt grid (`repeat(14, minmax(0, 1fr))`) alongside live Workspace Progress, Critical Tasks, Next Due Date, and Story Points summary cards.
* **Workspace Dashboard (`WorkspaceDashboard.jsx`):** Displays live workspace name, user greeting, card/list/completed counts, and active member count.
* **Real-Time Updates (`socket.js`, `App.jsx`):** Socket.IO broadcasts `board:updated`, `members:updated`, and `invitations:updated` so changes appear simultaneously across all open browser tabs without manual refresh.

---

## 4. PostgreSQL Database Schema

```mermaid
erDiagram
    USERS ||--o{ WORKSPACES : owns
    USERS ||--o{ WORKSPACE_MEMBERS : joins
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : has
    WORKSPACES ||--o{ BOARDS : contains
    USERS ||--o{ BOARDS : owns
    BOARDS ||--o{ LISTS : organizes
    LISTS ||--o{ CARDS : holds
    USERS ||--o{ CARDS : completes
```

### Table Definitions (`server/src/db/postgresdb.js`)

1. **`users`**
   * `id`: `SERIAL PRIMARY KEY`
   * `name`: `VARCHAR NOT NULL`
   * `email`: `VARCHAR UNIQUE NOT NULL`
   * `password`: `VARCHAR NOT NULL` (bcrypt hash)
   * `role`: `VARCHAR(20) NOT NULL DEFAULT 'member'`
   * `avatar`: `TEXT NOT NULL DEFAULT ''`
   * `status`: `VARCHAR(20) NOT NULL DEFAULT 'active'` (`active`, `invited`, `suspended`)
   * `created_at`, `updated_at`: `TIMESTAMP`

2. **`workspaces`**
   * `id`: `SERIAL PRIMARY KEY`
   * `name`: `VARCHAR(100) NOT NULL`
   * `description`: `TEXT NOT NULL DEFAULT ''`
   * `owner_id`: `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   * `created_at`, `updated_at`: `TIMESTAMP`

3. **`workspace_members`**
   * `id`: `SERIAL PRIMARY KEY`
   * `workspace_id`: `INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
   * `user_id`: `INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE`
   * `invited_by`: `INTEGER REFERENCES users(id) ON DELETE SET NULL`
   * `role`: `VARCHAR(40) NOT NULL DEFAULT 'Standard Contributor'`
   * `status`: `VARCHAR(20) NOT NULL DEFAULT 'pending'` (`pending`, `accepted`, `declined`)
   * `created_at`, `updated_at`: `TIMESTAMP`
   * `UNIQUE (workspace_id, user_id)`

4. **`boards`**
   * `id`: `SERIAL PRIMARY KEY`
   * `title`: `VARCHAR NOT NULL`
   * `owner_id`: `INTEGER REFERENCES users(id)`
   * `workspace_id`: `INTEGER REFERENCES workspaces(id) ON DELETE CASCADE`

5. **`lists`**
   * `id`: `SERIAL PRIMARY KEY`
   * `title`: `VARCHAR NOT NULL`
   * `position`: `DOUBLE PRECISION NOT NULL`
   * `board_id`: `INTEGER REFERENCES boards(id) ON DELETE CASCADE`

6. **`cards`**
   * `id`: `SERIAL PRIMARY KEY`
   * `title`: `VARCHAR NOT NULL`
   * `description`: `TEXT`
   * `position`: `DOUBLE PRECISION NOT NULL`
   * `list_id`: `INTEGER REFERENCES lists(id) ON DELETE CASCADE`
   * `priority`: `VARCHAR(20) NOT NULL DEFAULT 'Medium'`
   * `story_points`: `INTEGER NOT NULL DEFAULT 0`
   * `due_window`: `VARCHAR(100) NOT NULL DEFAULT ''`
   * `labels`: `TEXT[] NOT NULL DEFAULT '{}'`
   * `assignee_ids`: `INTEGER[] NOT NULL DEFAULT '{}'`
   * `is_completed`: `BOOLEAN NOT NULL DEFAULT FALSE`
   * `completed_at`: `TIMESTAMP`
   * `completed_by`: `INTEGER REFERENCES users(id) ON DELETE SET NULL`

---

## 5. REST & Socket.IO API Specification

### Authentication (`/api/auth`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user in PostgreSQL & issue JWT |
| `POST` | `/api/auth/login` | Authenticate user & set JWT cookie/token |
| `POST` | `/api/auth/logout` | Clear auth cookie |
| `GET` | `/api/auth/me` | Return current authenticated user |

### Workspaces & Invitations (`/api/workspaces`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/workspaces` | List workspaces owned by or shared with current user |
| `POST` | `/api/workspaces` | Create a new workspace |
| `GET` | `/api/workspaces/:id` | Get workspace details (owner or accepted member) |
| `PUT` | `/api/workspaces/:id` | Update workspace name/description (owner only) |
| `DELETE` | `/api/workspaces/:id` | Delete workspace and cascade boards/lists/cards (owner only) |
| `GET` | `/api/workspaces/:id/members` | List workspace owner + members (`pending`/`accepted`) |
| `POST` | `/api/workspaces/:id/members` | Invite an existing registered user by email |
| `PUT` | `/api/workspaces/:id/members/:memberId` | Update member RBAC role (owner only) |
| `DELETE` | `/api/workspaces/:id/members/:memberId` | Remove member / cancel invite (owner only) |
| `GET` | `/api/workspaces/invitations/pending` | List pending workspace invitations for current user |
| `POST` | `/api/workspaces/invitations/:inviteId/respond` | Accept or decline a pending invitation |

### Boards, Lists & Cards (`/api/boards`, `/api/lists`, `/api/cards`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/boards?workspace_id=...` | List boards for a workspace |
| `POST` | `/api/boards` | Create a board in a workspace |
| `PUT` | `/api/boards/:id` | Update board title |
| `DELETE` | `/api/boards/:id` | Delete board |
| `GET` | `/api/lists/board/:boardId` | List columns for a board ordered by `position` |
| `POST` | `/api/lists` | Create a list column |
| `PUT` | `/api/lists/:id` | Update list title or `position` |
| `DELETE` | `/api/lists/:id` | Delete list |
| `GET` | `/api/cards/list/:listId` | List active (`is_completed = FALSE`) cards in a list |
| `GET` | `/api/cards/history?board_id=...` | List completed (`is_completed = TRUE`) cards for a board |
| `POST` | `/api/cards` | Create a card with metadata (`priority`, `story_points`, `due_window`, `labels`, `assignee_ids`) |
| `PUT` | `/api/cards/:id` | Update card fields or move between lists |
| `POST` | `/api/cards/:id/complete` | Mark card completed & move to History |
| `DELETE` | `/api/cards/:id` | Permanently delete card |

### Socket.IO Events (`server/src/socket/socket.js`)

* **Client → Server:** `join:workspace(workspaceId)`, `leave:workspace(workspaceId)`, `join:user(userId)`
* **Server → Client:** `board:updated`, `members:updated`, `invitations:updated`

---

## 6. Local Development

1. **Backend (`server/`):**
   ```bash
   cd server
   npm run dev
   ```
   Requires `PORT`, `JWT_SECRET`, `DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PASSWORD`, `DB_PORT`, `FRONTEND_URL` (and `MONGO_URL` if using dual-DB startup) in `server/.env`.

2. **Frontend (`client/`):**
   ```bash
   cd client
   npm run dev
   ```
   Runs on `http://localhost:5173` with Vite proxies forwarding `/api` and `/socket.io` to `http://localhost:5000`.
