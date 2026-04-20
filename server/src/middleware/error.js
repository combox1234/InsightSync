import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

function normalizeError(err) {
  if (err instanceof ApiError) {
    return err;
  }

  if (err?.name === "ValidationError") {
    return new ApiError(
      400,
      "Validation failed",
      Object.values(err.errors).map((item) => item.message)
    );
  }

  if (err?.name === "CastError") {
    return new ApiError(400, `Invalid ${err.path}`);
  }

  if (err?.code === 11000) {
    const duplicateFields = Object.keys(err?.keyPattern ?? {});
    return new ApiError(409, `Duplicate value for field(s): ${duplicateFields.join(", ")}`);
  }

  return new ApiError(500, "Internal server error");
}

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;

  const payload = {
    success: false,
    message: normalized.message || "Something went wrong"
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  if (env.nodeEnv === "development" && statusCode >= 500) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

