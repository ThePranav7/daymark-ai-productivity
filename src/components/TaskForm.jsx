import { useEffect, useState } from "react";
import { Check, LoaderCircle, Sparkles, X } from "lucide-react";
import { api } from "../api.js";

const emptyTask = { title: "", description: "", status: "todo", priority: "medium", category: "Work", dueDate: "", subtasks: [] };

export default function TaskForm({ task, onClose, onSave }) {
  const [form, setForm] = useState(task ? { ...emptyTask, ...task, dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : "" } : emptyTask);
  const [saving, setSaving] = useState(false);
  const [assistLoading, setAssistLoading] = useState(false);
  const [assistError, setAssistError] = useState("");
  const [error, setError] = useState("");
  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function generate() {
    if (form.title.trim().length < 3) { setAssistError("Add a task title first, then ask the assistant."); return; }
    setAssistError(""); setAssistLoading(true);
    try {
      const response = await api.assist({ title: form.title, description: form.description, mode: "breakdown" });
      setForm((current) => ({ ...current, description: response.suggestion.description, subtasks: response.suggestion.steps }));
    } catch (err) { setAssistError(err.message || "The assistant is unavailable right now."); }
    finally { setAssistLoading(false); }
  }

  async function submit(event) {
    event.preventDefault(); setError("");
    if (form.title.trim().length < 2) { setError("Give this task a title of at least 2 characters."); return; }
    setSaving(true);
    try { await onSave({ ...form, title: form.title.trim(), description: form.description.trim(), dueDate: form.dueDate || null }); onClose(); }
    catch (err) { setError(err.message || "Could not save this task."); }
    finally { setSaving(false); }
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
    <header className="modal-header"><div><p className="modal-kicker">{task ? "MAKE A CHANGE" : "START WITH ONE THING"}</p><h2 id="task-modal-title">{task ? "Edit task" : "Create a task"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></header>
    <form onSubmit={submit} className="task-form">
      <label className="field-label">Task title<input className="form-input" value={form.title} onChange={(e) => setField("title", e.target.value)} maxLength={120} placeholder="What would you like to move forward?" autoFocus required /></label>
      <label className="field-label">A little context<textarea className="form-input form-textarea" value={form.description} onChange={(e) => setField("description", e.target.value)} maxLength={1200} rows={3} placeholder="Add a useful detail or a definition of done..." /></label>
      <div className="ai-action-row"><button type="button" className="ai-generate" onClick={generate} disabled={assistLoading}>{assistLoading ? <LoaderCircle size={15} className="spin" /> : <Sparkles size={15} />} {assistLoading ? "Thinking..." : "Draft details + steps"}</button><span>Mock AI / no API key needed</span></div>
      {assistError && <p className="inline-error" role="alert">{assistError}</p>}
      {form.subtasks?.length > 0 && <div className="subtask-preview"><div className="subtask-preview-head"><span>Suggested steps</span><button type="button" onClick={() => setField("subtasks", [])}>Clear</button></div>{form.subtasks.map((step, index) => <div key={index + "-" + step.title} className="subtask-preview-item"><span className={step.completed ? "mini-check done" : "mini-check"}>{step.completed ? <Check size={10} /> : index + 1}</span>{step.title}</div>)}</div>}
      <div className="form-grid">
        <label className="field-label">Priority<select className="form-input" value={form.priority} onChange={(e) => setField("priority", e.target.value)}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label className="field-label">Category<select className="form-input" value={form.category} onChange={(e) => setField("category", e.target.value)}><option>Work</option><option>Personal</option><option>Learning</option><option>Wellbeing</option></select></label>
        <label className="field-label">Deadline<input type="date" className="form-input" value={form.dueDate} onChange={(e) => setField("dueDate", e.target.value)} /></label>
        <label className="field-label">Status<select className="form-input" value={form.status} onChange={(e) => setField("status", e.target.value)}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Complete</option></select></label>
      </div>
      {error && <p className="inline-error" role="alert">{error}</p>}<footer className="modal-footer"><button type="button" className="button-quiet" onClick={onClose}>Cancel</button><button className="button-primary" disabled={saving}>{saving ? <LoaderCircle className="spin" size={15} /> : null}{saving ? "Saving..." : task ? "Save changes" : "Create task"}</button></footer>
    </form>
  </section></div>;
}
