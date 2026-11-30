import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import Sidebar from "./components/navigation/Sidebar";
import TopNavbar from "./components/navigation/TopNavbar";
import CardDetailModal from "./features/cardModal/CardDetailModal";
import NewCardModal from "./features/board/NewCardModal";
import AiDrawer from "./features/ai/AiDrawer";
import ToastContainer from "./components/common/Toast";
import AuthView from "./features/auth/AuthView";
import AppRoutes, { PATH_TO_VIEW, VIEW_PATHS } from "./routes/AppRoutes";
import { fetchMe } from "./features/auth/authSlice";
import { fetchWorkspaceBoardData } from "./features/board/boardSlice";
import {
  fetchPendingInvitations,
  fetchWorkspaceMembers,
} from "./features/rbac/rbacSlice";
import {
  setActiveView,
  toggleMobileMenu,
  openNewCardModal,
  toggleAiDrawer,
  setSelectedWorkspace,
  showToast,
} from "./features/ui/uiSlice";
import Icon from "./components/common/Icon";

function App() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { activeView, isMobileMenuOpen } = useAppSelector((state) => state.ui);
  const {
    isAuthenticated,
    isCheckingAuth,
    user: authUser,
  } = useAppSelector((state) => state.auth);
  const { activeWorkspaceId } = useAppSelector((state) => state.board);
  const socketRef = useRef(null);

  // Check active session on startup
  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // Sync browser URL -> Redux activeView (handles Back/Forward & direct URLs)
  useEffect(() => {
    const viewFromPath = PATH_TO_VIEW[location.pathname];
    if (viewFromPath && viewFromPath !== activeView) {
      dispatch(setActiveView(viewFromPath));
    }
  }, [location.pathname, dispatch]);

  // Sync Redux activeView -> browser URL
  useEffect(() => {
    if (!isAuthenticated) return;
    const targetPath = VIEW_PATHS[activeView] || "/board";
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  }, [activeView, isAuthenticated, navigate]);

  // Real-time Socket.IO connection for simultaneous updates across tabs/users
  useEffect(() => {
    if (!isAuthenticated || !authUser?.id) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || "/";
    const socket = io(socketUrl, { withCredentials: true });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join:user", authUser.id);
      if (activeWorkspaceId) {
        socket.emit("join:workspace", activeWorkspaceId);
      }
    });

    socket.on("invitations:updated", () => {
      dispatch(fetchPendingInvitations());
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [dispatch, isAuthenticated, authUser?.id]);

  // Join active workspace room & listen for board/member updates
  useEffect(() => {
    const socket = socketRef.current;
    if (!isAuthenticated || !activeWorkspaceId) return;

    dispatch(fetchWorkspaceMembers(activeWorkspaceId));

    if (!socket) return;
    socket.emit("join:workspace", activeWorkspaceId);

    const handleBoardUpdated = () => {
      dispatch(fetchWorkspaceBoardData(activeWorkspaceId));
    };
    const handleMembersUpdated = () => {
      dispatch(fetchWorkspaceMembers(activeWorkspaceId));
    };

    socket.on("board:updated", handleBoardUpdated);
    socket.on("members:updated", handleMembersUpdated);

    return () => {
      socket.off("board:updated", handleBoardUpdated);
      socket.off("members:updated", handleMembersUpdated);
      socket.emit("leave:workspace", activeWorkspaceId);
    };
  }, [dispatch, isAuthenticated, activeWorkspaceId]);

  // Load workspaces, boards, lists, cards, and pending invitations once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    dispatch(fetchPendingInvitations()).then((invRes) => {
      if (
        fetchPendingInvitations.fulfilled.match(invRes) &&
        invRes.payload.length > 0
      ) {
        dispatch(
          showToast({
            message: `You have ${invRes.payload.length} pending workspace invitation(s). Click the bell icon to accept.`,
            type: "info",
          }),
        );
      }
    });
    dispatch(fetchWorkspaceBoardData()).then((res) => {
      if (fetchWorkspaceBoardData.fulfilled.match(res)) {
        const wsName = res.payload.activeWorkspace?.name;
        if (wsName) {
          dispatch(setSelectedWorkspace(wsName));
        }
      }
    });
  }, [dispatch, isAuthenticated]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in input or textarea
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.tagName === "SELECT"
      ) {
        return;
      }

      if (e.key === "n" || e.key === "c") {
        e.preventDefault();
        dispatch(openNewCardModal());
      } else if (e.key === "a") {
        e.preventDefault();
        dispatch(toggleAiDrawer());
      } else if (e.key === "1") {
        dispatch(setActiveView("kanban"));
      } else if (e.key === "2") {
        dispatch(setActiveView("table"));
      } else if (e.key === "3") {
        dispatch(setActiveView("timeline"));
      } else if (e.key === "4") {
        dispatch(setActiveView("ai"));
      } else if (e.key === "5") {
        dispatch(setActiveView("analytics"));
      } else if (e.key === "6") {
        dispatch(setActiveView("automation"));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dispatch]);

  const mobileNavItems = [
    { id: "kanban", label: "Board", icon: "view_kanban" },
    { id: "table", label: "Table", icon: "table_chart" },
    { id: "timeline", label: "Timeline", icon: "timeline" },
    { id: "ai", label: "AI Insights", icon: "auto_awesome" },
    { id: "analytics", label: "Analytics", icon: "monitoring" },
    { id: "automation", label: "Automation", icon: "bolt" },
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "history", label: "History", icon: "history" },
    { id: "rbac", label: "Team & RBAC", icon: "shield_person" },
  ];

  if (isCheckingAuth) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0b1326] text-[#dae2fd]">
        <div className="text-xs font-medium text-[#908fa0]">
          Loading Worklio...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b1326] text-[#dae2fd]">
      {/* Desktop & Tablet Sidebar */}
      <div className="flex-shrink-0 hidden md:flex">
        <Sidebar />
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => dispatch(toggleMobileMenu())}
          />
          <div className="relative w-64 bg-[#060e20] border-r border-[#2d3449] p-4 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#2d3449]">
                <div className="flex items-center gap-2">
                  <img
                    src="/worklio-logo-darkmode.png"
                    alt="Worklio"
                    className="h-7 w-auto object-contain max-w-[140px]"
                  />
                </div>
                <button
                  onClick={() => dispatch(toggleMobileMenu())}
                  className="p-1 text-[#908fa0] hover:text-white"
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <nav className="space-y-1">
                {mobileNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => dispatch(setActiveView(item.id))}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      activeView === item.id
                        ? "bg-[#6366f1] text-white shadow-sm font-semibold"
                        : "text-[#908fa0] hover:text-white hover:bg-[#171f33]"
                    }`}
                  >
                    <Icon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top Navigation matching user screenshot */}
        <TopNavbar />

        {/* URL-Based View Router */}
        <main className="relative flex-1 overflow-auto">
          <AppRoutes activeView={activeView} />
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <CardDetailModal />
      <NewCardModal />
      <AiDrawer />
      <ToastContainer />
    </div>
  );
}

export default App;
