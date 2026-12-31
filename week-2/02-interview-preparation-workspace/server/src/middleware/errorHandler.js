import { HttpError, ProviderError } from "../utils/errors.js";

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: "Route not found." });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof ProviderError) {
    console.error("Provider error:", err.message);
    return res.status(502).json({ error: "The AI service failed to produce a response. Please try again." });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  console.error("Server error:", err.message);
  return res.status(500).json({ error: "Internal server error." });
}
