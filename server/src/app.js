require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRouter = require("./router/authRouter");
const boardRoutes = require("./router/boardRoutes");
const boardCrudRoutes = require("./router/boardCrudRoutes");
const listRoutes = require("./router/listRoutes");
const cardRoutes = require("./router/cardRoutes");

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

module.exports = app;
