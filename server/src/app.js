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

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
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
