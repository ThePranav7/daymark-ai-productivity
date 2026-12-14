import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import Task from "../models/Task.js";
import { connectMongo } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncRoute } from "../middleware/errors.js";

const router = Router();
router.use(requireAuth);
const subtaskSchema = z.object({ title: z.string().trim().min(1).max(160), completed: z.boolean().optional().default(false) });
const taskSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1200).optional().default(""),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  category: z.string().trim().min(1).max(40).optional().default("Personal"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional().transform((v) => v ? new Date(`${v}T23:59:59.999Z`) : null),
  subtasks: z.array(subtaskSchema).max(20).optional().default([]),
});
const updateSchema = taskSchema.partial();
const badId = (res) => res.status(400).json({ error: { code: "INVALID_ID", message: "That task ID is not valid." } });

router.get("/", asyncRoute(async (req, res) => {
  await connectMongo();
  const filter = { user: req.user.id };
  for (const key of ["status", "priority", "category"]) if (req.query[key]) filter[key] = String(req.query[key]);
  if (req.query.q) {
    const safe = String(req.query.q).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ title: { $regex: safe, $options: "i" } }, { description: { $regex: safe, $options: "i" } }, { category: { $regex: safe, $options: "i" } }];
  }
  const sortKey = String(req.query.sort || "dueDate");
  const sort = sortKey === "created" ? { createdAt: -1 } : sortKey === "priority" ? { priority: -1, dueDate: 1 } : { dueDate: 1, createdAt: -1 };
  const tasks = await Task.find(filter).sort(sort).limit(100).lean();
  return res.json({ tasks });
}));

router.post("/", asyncRoute(async (req, res) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Check the task fields and try again." } });
  await connectMongo();
  const task = await Task.create({ ...parsed.data, user: req.user.id });
  return res.status(201).json({ task });
}));

router.get("/:id", asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
  await connectMongo();
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id }).lean();
  if (!task) return res.status(404).json({ error: { code: "TASK_NOT_FOUND", message: "Task not found." } });
  return res.json({ task });
}));

router.patch("/:id", asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: { code: "INVALID_INPUT", message: "Check the task fields and try again." } });
  await connectMongo();
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: parsed.data },
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ error: { code: "TASK_NOT_FOUND", message: "Task not found." } });
  return res.json({ task });
}));

router.delete("/:id", asyncRoute(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return badId(res);
  await connectMongo();
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ error: { code: "TASK_NOT_FOUND", message: "Task not found." } });
  return res.json({ deleted: true, id: req.params.id });
}));

export default router;
