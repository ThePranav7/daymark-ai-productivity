import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Sign in to continue." } });
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ error: { code: "AUTH_NOT_CONFIGURED", message: "Authentication is not configured." } });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    req.user = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return res.status(401).json({ error: { code: "INVALID_TOKEN", message: "Your session has expired. Sign in again." } });
  }
}

export function signToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    const error = new Error("Set JWT_SECRET to a random value with at least 32 characters.");
    error.status = 503;
    error.code = "AUTH_NOT_CONFIGURED";
    throw error;
  }
  return jwt.sign({ sub: String(user._id), email: user.email }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "7d",
    issuer: "daymark-api",
    audience: "daymark-web",
  });
}
