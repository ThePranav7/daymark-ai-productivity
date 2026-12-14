export function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function notFound(req, res) {
  return res.status(404).json({ error: { code: "NOT_FOUND", message: "That endpoint does not exist." } });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number(error.status) || (error.name === "ValidationError" ? 400 : 500);
  const code = error.code || (error.name === "ValidationError" ? "VALIDATION_ERROR" : "INTERNAL_ERROR");
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "Something went wrong. Please try again."
    : error.message || "Something went wrong.";
  if (status >= 500) console.error("API error:", error.message);
  return res.status(status).json({ error: { code, message } });
}
