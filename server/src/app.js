require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRouter = require("./router/authRouter");
const boardRoutes = require("./router/boardRoutes");
const boardCrudRoutes = require("./router/boardCrudRoutes");
const listRoutes = require("./router/listRoutes");
const cardRoutes = require("./router/cardRoutes");
const aiRoutes = require("./router/aiRoutes");

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const corsOptions = {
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
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/workspaces", boardRoutes);
app.use("/api/boards", boardCrudRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/cards", cardRoutes);
app.use("/api/ai", aiRoutes);

const serverPublicDir = path.join(__dirname, "../../public");
const clientDistDir = path.join(__dirname, "../../../client/dist");
const staticDir = fs.existsSync(serverPublicDir)
  ? serverPublicDir
  : fs.existsSync(clientDistDir)
    ? clientDistDir
    : null;

if (staticDir) {
  app.use(express.static(staticDir));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      return next();
    }
    return res.sendFile(path.join(staticDir, "index.html"));
  });
}

module.exports = app;
