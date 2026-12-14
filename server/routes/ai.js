import { Router } from "express";
import { z } from "zod";
import { mockAssist } from "../services/ai/mockAssist.js";

const router = Router();
const schema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1200).optional().default(""),
  mode: z.enum(["draft", "breakdown"]).optional().default("breakdown"),
});

router.post("/assist", (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Add a task title of at least 3 characters." } });
  return res.json({ suggestion: mockAssist(parsed.data) });
});

export default router;
