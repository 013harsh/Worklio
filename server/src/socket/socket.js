const { Server } = require("socket.io");

function initSocket(httpServer) {
  const allowedOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const cleanOrigin = origin.replace(/\/+$/, "");
        if (
          cleanOrigin === "http://localhost:5173" ||
          cleanOrigin === "http://127.0.0.1:5173" ||
          allowedOrigins.includes(cleanOrigin) ||
          /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(cleanOrigin)
        ) {
          return callback(null, true);
        }
        return callback(new Error(`Socket CORS blocked for origin: ${origin}`));
      },
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("join:workspace", (workspaceId) => {
      if (workspaceId) {
        socket.join(`workspace:${workspaceId}`);
      }
    });

    socket.on("leave:workspace", (workspaceId) => {
      if (workspaceId) {
        socket.leave(`workspace:${workspaceId}`);
      }
    });

    socket.on("join:user", (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });
  });

  return io;
}

function emitWorkspaceEvent(req, workspaceId, event = "board:updated") {
  const io = req.app?.get("io");
  if (io && workspaceId) {
    io.to(`workspace:${workspaceId}`).emit(event, { workspaceId });
  }
}

function emitUserEvent(req, userId, event = "invitations:updated") {
  const io = req.app?.get("io");
  if (io && userId) {
    io.to(`user:${userId}`).emit(event, { userId });
  }
}

module.exports = {
  initSocket,
  emitWorkspaceEvent,
  emitUserEvent,
};
