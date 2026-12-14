import mongoose from "mongoose";

const subtaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  completed: { type: Boolean, default: false },
}, { _id: true });

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1200, default: "" },
  status: { type: String, enum: ["todo", "in_progress", "done"], default: "todo", index: true },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium", index: true },
  category: { type: String, trim: true, maxlength: 40, default: "Personal" },
  dueDate: { type: Date, default: null },
  subtasks: { type: [subtaskSchema], default: [] },
}, { timestamps: true });

taskSchema.index({ user: 1, status: 1, dueDate: 1 });
taskSchema.index({ user: 1, createdAt: -1 });

export default mongoose.models.Task || mongoose.model("Task", taskSchema);
