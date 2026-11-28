const express = require("express");
const cookieParser = require("cookie-parser");

const authRouter = require("./router/authRouter");

const app = express();

// Body parser middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parser middleware
app.use(cookieParser());

// Health Check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "Worklio Backend API",
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use("/api/auth", authRouter);

// 404 Route Not Found Middleware
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found`,
  });
});

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  // ── MongoDB / Mongoose errors ──────────────────────────────────────────────

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  // Mongoose duplicate key (code 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({
      success: false,
      message: field
        ? `An account with that ${field} already exists.`
        : "Duplicate entry.",
    });
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid format for parameter: ${err.path}`,
    });
  }

  // ── PostgreSQL errors ──────────────────────────────────────────────────────

  // Unique constraint violation (email already exists, etc.)
  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "An account with this email address already exists.",
    });
  }

  // Foreign key violation
  if (err.code === "23503") {
    return res.status(400).json({
      success: false,
      message: "Related resource not found.",
    });
  }

  // Invalid input syntax (e.g. text where integer expected)
  if (err.code === "22P02") {
    return res.status(400).json({
      success: false,
      message: "Invalid input format.",
    });
  }

  // ── Generic fallback ───────────────────────────────────────────────────────

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

module.exports = app;
