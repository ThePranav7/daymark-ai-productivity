import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownUp, ArrowRight, CalendarClock, Check, ChevronDown, CircleCheck, Clock3, Filter, Menu, Plus, Search, Sparkles, Target, X } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import AuthScreen from "./components/AuthScreen.jsx";
import TaskItem from "./components/TaskItem.jsx";
import TaskForm from "./components/TaskForm.jsx";
import StatCard from "./components/StatCard.jsx";
import AiAssistant from "./components/AiAssistant.jsx";
import { api, isDemoMode, setToken } from "./api.js";
import { addDemoTask, clearSession, deleteDemoTask, readSession, readTasks, resetTasks, saveSession, updateDemoTask } from "./demoStore.js";

function isoToday() {
  const date = new Date();
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
function headingFor(view) {
  if (view.startsWith("category:")) return view.split(":")[1];
  return ({ today: "Today's focus", all: "All your tasks", upcoming: "Coming up", completed: "A look back" })[view] || "Today's focus";
}
function relativeDate() {
  return new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

export default function App() {
  const [user, setUser] = useState(() => isDemoMode ? readSession() : null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [activeView, setActiveView] = useState("today");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("due");
  const [modalTask, setModalTask] = useState(undefined);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [toast, setToast] = useState("");

  const loadTasks = useCallback(async () => {
    if (!user) return;
    setLoading(true); setTaskError("");
    try {
      const items = isDemoMode ? readTasks(user.email) : (await api.listTasks()).tasks;
      setTasks(items || []);
    } catch (error) {
      setTaskError(error.message || "Could not load your tasks.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadTasks();
    else setTasks([]);
  }, [user, loadTasks]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const counts = useMemo(() => {
    const done = tasks.filter((task) => task.status === "done").length;
    const today = tasks.filter((task) => task.status !== "done" && task.dueDate && String(task.dueDate).slice(0, 10) === isoToday()).length;
    const active = tasks.filter((task) => task.status === "in_progress").length;
    return { done, today, active, total: tasks.length, percent: tasks.length ? Math.round(done / tasks.length * 100) : 0 };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = tasks.filter((task) => {
      if (query && !(task.title + " " + task.description + " " + task.category).toLowerCase().includes(query)) return false;
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (activeView === "completed" && task.status !== "done") return false;
      if (activeView === "upcoming" && (!task.dueDate || String(task.dueDate).slice(0, 10) < isoToday() || task.status === "done")) return false;
      if (activeView === "today" && task.status === "done") return false;
      if (activeView.startsWith("category:") && task.category !== activeView.split(":")[1]) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sortBy === "priority") return ({ high: 0, medium: 1, low: 2 }[a.priority] ?? 1) - ({ high: 0, medium: 1, low: 2 }[b.priority] ?? 1);
      if (sortBy === "recent") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
    });
    return list;
  }, [tasks, search, statusFilter, priorityFilter, activeView, sortBy]);

  function handleAuthenticated(nextUser) {
    if (!isDemoMode) saveSession(nextUser);
    setUser(nextUser); setActiveView("today");
  }
  function logout() {
    clearSession(); setToken(null); setUser(null); setTasks([]);
  }
  async function saveTask(payload) {
    if (isDemoMode) {
      const next = payload._id ? updateDemoTask(user.email, payload._id, payload) : addDemoTask(user.email, payload);
      setTasks(next);
    } else {
      if (payload._id) await api.updateTask(payload._id, payload);
      else await api.createTask(payload);
      await loadTasks();
    }
    setToast(payload._id ? "Task updated" : "Task added to your day");
  }
  async function toggleTask(task) {
    const status = task.status === "done" ? "todo" : "done";
    if (isDemoMode) setTasks(updateDemoTask(user.email, task._id, { status }));
    else {
      try { await api.updateTask(task._id, { status }); await loadTasks(); }
      catch (error) { setTaskError(error.message); return; }
    }
    setToast(status === "done" ? "Nice work. One less thing on your mind." : "Task moved back to your list");
  }
  async function removeTask(task) {
    if (!window.confirm("Delete “" + task.title + "”?")) return;
    if (isDemoMode) setTasks(deleteDemoTask(user.email, task._id));
    else {
      try { await api.deleteTask(task._id); await loadTasks(); }
      catch (error) { setTaskError(error.message); return; }
    }
    setToast("Task deleted");
  }
  async function createSuggested(title) {
    try { await saveTask({ title, description: "", status: "todo", priority: "medium", category: "Work", dueDate: null, subtasks: [] }); }
    catch (error) { setTaskError(error.message || "Could not add suggested task."); }
  }
  function clearFilters() { setSearch(""); setStatusFilter("all"); setPriorityFilter("all"); }

  if (!user) return <AuthScreen onAuthenticated={handleAuthenticated} />;
  const focusTask = tasks.find((task) => task.status === "in_progress") || tasks.find((task) => task.status !== "done");

  return <div className="app-shell">
    <div className={"sidebar-overlay " + (mobileSidebar ? "show" : "")} onClick={() => setMobileSidebar(false)} />
    <div className={"sidebar-container " + (mobileSidebar ? "mobile-open" : "")}>
      <Sidebar activeView={activeView} onNavigate={(view) => { setActiveView(view); setMobileSidebar(false); }} user={user} onLogout={logout} />
    </div>
    <main className="main-workspace">
      <header className="top-header">
        <button className="mobile-menu icon-button" onClick={() => setMobileSidebar(true)} aria-label="Open navigation"><Menu size={20} /></button>
        <div className="top-date"><span className="date-dot" />{relativeDate()}</div>
        <div className="top-header-actions">
          <div className="header-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" /><kbd>⌘ K</kbd></div>
          <span className="header-divider" /><button className="header-avatar" title={user.name}>{user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</button>
        </div>
      </header>
      <div className="page-content">
        {isDemoMode && <div className="demo-banner"><Sparkles size={14} /><span><b>Demo workspace</b> - tasks stay in this browser. Add MongoDB credentials to enable secure, shared accounts.</span><button onClick={() => setTasks(resetTasks(user.email))}>Reset sample data</button></div>}
        <section className="welcome-row"><div><p className="welcome-kicker">A LITTLE SPACE TO THINK</p><h1>{greeting()}, {user.name.split(" ")[0]}<span className="greeting-sun">✳</span></h1><p className="welcome-copy">Here's your day, at a glance. Take it one thing at a time.</p></div><button className="button-primary create-button" onClick={() => setModalTask(null)}><Plus size={17} />New task</button></section>
        {taskError && <div role="alert" className="page-error"><span>{taskError}</span><button onClick={() => setTaskError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
        <section className="stats-grid" aria-label="Task statistics">
          <StatCard label="Due today" value={counts.today} caption="A few things to move forward" icon={CalendarClock} accent="amber" />
          <StatCard label="In motion" value={counts.active} caption="You've already made a start" icon={Activity} accent="blue" trend="In progress" />
          <StatCard label="Completed" value={counts.done} caption="Small wins add up" icon={CircleCheck} accent="green" />
          <StatCard label="Week's progress" value={counts.percent + "%"} caption="You're building good momentum" icon={Target} accent="violet" />
        </section>
        <section className="dashboard-grid">
          <div className="task-board panel">
            <header className="panel-heading"><div><p className="panel-eyebrow">YOUR TASK LIST</p><h2>{headingFor(activeView)} <span>{visibleTasks.length}</span></h2></div>
              <div className="panel-tools">
                <label className="select-wrap"><Filter size={13} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="all">All status</option><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Complete</option></select><ChevronDown size={13} /></label>
                <label className="select-wrap"><ArrowDownUp size={13} /><select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort tasks"><option value="due">Due date</option><option value="priority">Priority</option><option value="recent">Recently added</option></select><ChevronDown size={13} /></label>
              </div>
            </header>
            <div className="task-filter-row">
              <button className={"filter-chip " + (priorityFilter === "all" ? "selected" : "")} onClick={() => setPriorityFilter("all")}>All tasks</button>
              <button className={"filter-chip " + (priorityFilter === "high" ? "selected" : "")} onClick={() => setPriorityFilter(priorityFilter === "high" ? "all" : "high")}><i className="priority-dot priority-high" />High priority</button>
              <button className={"filter-chip " + (priorityFilter === "medium" ? "selected" : "")} onClick={() => setPriorityFilter(priorityFilter === "medium" ? "all" : "medium")}><i className="priority-dot priority-medium" />Medium</button>
              <span className="filter-spacer" />
              {(search || statusFilter !== "all" || priorityFilter !== "all") && <button className="clear-filters" onClick={clearFilters}>Clear filters</button>}
            </div>
            {loading ? <div className="loading-state"><span className="spinner dark-spinner" /><span>Bringing your day into focus...</span></div> : visibleTasks.length ? <div className="task-list">{visibleTasks.map((task) => <TaskItem key={task._id} task={task} onToggle={toggleTask} onEdit={(item) => setModalTask(item)} onDelete={removeTask} />)}</div> : <div className="empty-state"><span className="empty-icon"><Check size={20} /></span><h3>{search || statusFilter !== "all" || priorityFilter !== "all" ? "No tasks match those filters" : "A little breathing room"}</h3><p>{search || statusFilter !== "all" || priorityFilter !== "all" ? "Try clearing a filter or changing your search." : "Nothing on this list yet. Add a task when something needs your attention."}</p>{search || statusFilter !== "all" || priorityFilter !== "all" ? <button className="button-quiet" onClick={clearFilters}>Clear filters</button> : <button className="button-outline" onClick={() => setModalTask(null)}><Plus size={15} />Create a task</button>}</div>}
            <footer className="task-board-footer"><span><span className="live-dot" /> Your tasks, in one place</span><button onClick={() => setActiveView("all")}>View all tasks <ArrowRight size={14} /></button></footer>
          </div>
          <aside className="right-rail">
            <AiAssistant onCreateTask={createSuggested} />
            <section className="focus-card"><div className="focus-card-top"><span className="focus-icon"><Clock3 size={16} /></span><span className="focus-label">IN MOTION</span><span className="focus-live"><i /> NOW</span></div><p className="focus-title">{focusTask?.title || "Your next small win"}</p><p className="focus-description">{focusTask?.description || "Pick one thing to move forward. The rest can wait."}</p>{focusTask ? <button onClick={() => setModalTask(focusTask)}>Continue this task <ArrowRight size={14} /></button> : <button onClick={() => setModalTask(null)}>Choose a task <ArrowRight size={14} /></button>}<div className="focus-progress"><span style={{ width: focusTask?.status === "in_progress" ? "42%" : "8%" }} /></div></section>
            <section className="week-card"><div className="week-card-head"><div><p className="panel-eyebrow">A STEADY RHYTHM</p><h3>This week</h3></div><button aria-label="Weekly summary"><ArrowRight size={15} /></button></div><div className="week-chart" aria-label="Task activity for this week">{[0, 1, 2, 3, 4, 5, 6].map((day, index) => <div className="chart-day" key={day}><div className="chart-bars"><span style={{ height: [28, 46, 35, 68, 42, 56, 22][index] + "%" }} /><span style={{ height: [19, 30, 24, 39, 21, 31, 13][index] + "%" }} /></div><small>{["M", "T", "W", "T", "F", "S", "S"][index]}</small></div>)}</div><div className="week-card-foot"><span><i className="legend-primary" /> Completed</span><span><i className="legend-secondary" /> Added</span><b>{counts.done} done</b></div></section>
          </aside>
        </section>
        <footer className="main-footer"><span>DAYMARK / MAKE ROOM FOR WHAT MATTERS</span><span>Built for a thoughtful day <span className="footer-star">✳</span></span></footer>
      </div>
    </main>
    {modalTask !== undefined && <TaskForm task={modalTask || undefined} onClose={() => setModalTask(undefined)} onSave={saveTask} />}
    {toast && <div className="toast" role="status"><span><Check size={14} /></span>{toast}</div>}
  </div>;
}
