const { Server } = require("socket.io");

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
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
