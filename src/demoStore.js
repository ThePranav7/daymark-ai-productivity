const sessionKey = "daymark.demo.session.v1";
const tasksKey = (email) => "daymark.demo.tasks.v1:" + String(email || "guest").toLowerCase();

function dayOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}

function starterTasks() {
  return [
    { _id: "dm-1", title: "Shape the Q3 product story", description: "Turn the launch notes into a sharp narrative for the team.", status: "in_progress", priority: "high", category: "Work", dueDate: dayOffset(0), subtasks: [{ title: "Pull the latest product notes", completed: true }, { title: "Draft the core message", completed: false }, { title: "Share with the team", completed: false }], createdAt: new Date().toISOString() },
    { _id: "dm-2", title: "Send the revised proposal", description: "Add the updated timeline and scope before the client call.", status: "todo", priority: "high", category: "Work", dueDate: dayOffset(0), subtasks: [], createdAt: new Date().toISOString() },
    { _id: "dm-3", title: "Review portfolio case study", description: "Check the project screenshots and tighten the project summary.", status: "todo", priority: "medium", category: "Personal", dueDate: dayOffset(1), subtasks: [], createdAt: new Date().toISOString() },
    { _id: "dm-4", title: "Read the MongoDB index guide", description: "Make notes on query patterns and compound indexes.", status: "in_progress", priority: "low", category: "Learning", dueDate: dayOffset(2), subtasks: [{ title: "Review query filters", completed: false }, { title: "Write down two takeaways", completed: false }], createdAt: new Date().toISOString() },
    { _id: "dm-5", title: "Plan a proper lunch break", description: "Step away from the desk and reset for the afternoon.", status: "done", priority: "low", category: "Wellbeing", dueDate: dayOffset(0), subtasks: [], createdAt: new Date().toISOString() },
  ];
}

export function readSession() {
  try { return JSON.parse(localStorage.getItem(sessionKey) || "null"); } catch { return null; }
}
export function saveSession(user) {
  localStorage.setItem(sessionKey, JSON.stringify(user));
  return user;
}
export function clearSession() { localStorage.removeItem(sessionKey); }
export function readTasks(email) {
  const key = tasksKey(email);
  try {
    const value = localStorage.getItem(key);
    if (value) return JSON.parse(value);
    const sample = starterTasks();
    localStorage.setItem(key, JSON.stringify(sample));
    return sample;
  } catch { return starterTasks(); }
}
export function writeTasks(email, tasks) {
  localStorage.setItem(tasksKey(email), JSON.stringify(tasks));
  return tasks;
}
export function resetTasks(email) {
  const sample = starterTasks();
  return writeTasks(email, sample);
}
export function addDemoTask(email, task) {
  const next = [{ ...task, _id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...readTasks(email)];
  return writeTasks(email, next);
}
export function updateDemoTask(email, id, patch) {
  return writeTasks(email, readTasks(email).map((task) => task._id === id ? { ...task, ...patch, updatedAt: new Date().toISOString() } : task));
}
export function deleteDemoTask(email, id) {
  return writeTasks(email, readTasks(email).filter((task) => task._id !== id));
}
