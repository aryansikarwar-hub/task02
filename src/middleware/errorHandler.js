const mongoose = require("mongoose");

/**
 * Central Express error-handling middleware.
 * Catches errors forwarded via next(error) from any route/controller.
 *
 * Must be registered AFTER all routes in server.js (Express rule for error middleware).
 * Signature must have 4 params so Express recognises it as error middleware.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  // ── Mongoose CastError: invalid ObjectId format ──────────────────────────
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      success: false,
      data: null,
      message: `Invalid ID format: "${err.value}"`,
    });
  }

  // ── Mongoose ValidationError (schema validators triggered) ───────────────
  if (err.name === "ValidationError") {
    // Collect all validation messages into one readable string
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      data: null,
      message: messages.join("; "),
    });
  }

  // ── Mongoose Duplicate Key (unique constraint) ───────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(", ");
    return res.status(400).json({
      success: false,
      data: null,
      message: `Duplicate value for field: ${field}`,
    });
  }

  // ── Fallback: generic 500 ────────────────────────────────────────────────
  res.status(err.statusCode || 500).json({
    success: false,
    data: null,
    message: err.message || "Internal Server Error",
  });
};

/**
 * 404 handler — catches requests to routes that don't exist.
 * Register this BEFORE errorHandler but AFTER all valid routes.
 */
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    data: null,
    message: `Route "${req.method} ${req.originalUrl}" not found`,
  });
};

module.exports = { errorHandler, notFound };
