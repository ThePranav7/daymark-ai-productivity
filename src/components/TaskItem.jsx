import { Check, Clock3, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

function dueLabel(value) {
  if (!value) return "No deadline";
  const date = new Date(String(value).slice(0, 10) + "T12:00:00");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(date); target.setHours(0, 0, 0, 0);
  const diff = Math.round((target - today) / 86400000);
  if (diff === 0) return "Due today";
  if (diff === 1) return "Tomorrow";
  if (diff < 0) return "Overdue";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const done = task.status === "done";
  const completedSteps = task.subtasks?.filter((step) => step.completed).length || 0;
  const totalSteps = task.subtasks?.length || 0;
  const categoryClass = String(task.category || "personal").toLowerCase();
  return (
    <article className={"task-row " + (done ? "task-done" : "")}>
      <button className={"task-check " + (done ? "checked" : "")} onClick={() => onToggle(task)} aria-label={done ? "Mark task as not done" : "Mark task as done"}>{done && <Check size={13} strokeWidth={2.4} />}</button>
      <div className="task-content"><button className="task-title" onClick={() => onEdit(task)}>{task.title}</button>{task.description && <p className="task-description">{task.description}</p>}<div className="task-meta"><span className={"priority-dot priority-" + task.priority} /><span className={"priority-label priority-text-" + task.priority}>{task.priority} priority</span><span className="meta-separator">·</span><span className={"category-pill category-" + categoryClass}>{task.category}</span><span className="meta-separator">·</span><span className={"due-label " + (dueLabel(task.dueDate) === "Overdue" ? "overdue" : "")}><Clock3 size={12} />{dueLabel(task.dueDate)}</span>{totalSteps > 0 && <span className="step-count">{completedSteps}/{totalSteps} steps</span>}</div></div>
      <div className="task-actions"><button title="Edit task" aria-label="Edit task" onClick={() => onEdit(task)}><Pencil size={15} /></button><button title="Delete task" aria-label="Delete task" onClick={() => onDelete(task)}><Trash2 size={15} /></button><button title="More options" aria-label="More options"><MoreHorizontal size={17} /></button></div>
    </article>
  );
}
