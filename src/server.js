require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/task.routes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// ─── App Setup ──────────────────────────────────────────────────────────────

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Built-in Middleware ─────────────────────────────────────────────────────

app.use(express.json());             // Parse JSON request bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded bodies

// ─── Health Check ────────────────────────────────────────────────────────────

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    data: null,
    message: "Task Manager API is running 🚀",
  });
});

// ─── API Routes ──────────────────────────────────────────────────────────────

app.use("/tasks", taskRoutes);

// ─── Error Handling (must be after routes) ───────────────────────────────────

app.use(notFound);       // 404 for unknown routes
app.use(errorHandler);   // Central error handler

// ─── Start Server ────────────────────────────────────────────────────────────

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
    console.log(`📋 API base URL: http://localhost:${PORT}/tasks`);
  });
};

startServer();

module.exports = app; // Export for testing
