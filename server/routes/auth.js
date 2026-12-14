import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import User from "../models/User.js";
import { connectMongo } from "../db.js";
import { asyncRoute } from "../middleware/errors.js";
import { signToken, requireAuth } from "../middleware/auth.js";

const router = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false });
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
});
const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(8).max(128) });
const safeUser = (user) => ({ id: String(user._id), name: user.name, email: user.email });

router.post("/register", authLimit, asyncRoute(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Enter a name, valid email and password with at least 8 characters." } });
  await connectMongo();
  const email = parsed.data.email.toLowerCase();
  if (await User.exists({ email })) return res.status(409).json({ error: { code: "EMAIL_EXISTS", message: "An account with that email already exists." } });
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await User.create({ name: parsed.data.name, email, passwordHash });
  return res.status(201).json({ user: safeUser(user), token: signToken(user) });
}));

router.post("/login", authLimit, asyncRoute(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Enter a valid email and password." } });
  await connectMongo();
  const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select("+passwordHash");
  const matches = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;
  if (!matches) return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } });
  return res.json({ user: safeUser(user), token: signToken(user) });
}));

router.get("/me", requireAuth, asyncRoute(async (req, res) => {
  await connectMongo();
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ error: { code: "USER_NOT_FOUND", message: "This account is no longer available." } });
  return res.json({ user: safeUser(user) });
}));

export default router;
