import { CalendarDays, CircleCheck, House, ListTodo, LogOut } from "lucide-react";

const navigation = [
  { id: "today", label: "Today", icon: House },
  { id: "all", label: "All tasks", icon: ListTodo },
  { id: "upcoming", label: "Upcoming", icon: CalendarDays },
  { id: "completed", label: "Completed", icon: CircleCheck },
];

export default function Sidebar({ activeView, onNavigate, user, onLogout }) {
  return (
    <aside className="sidebar">
      <a className="brand-lockup" href="#home" aria-label="Daymark home">
        <span className="brand-mark"><span /></span>
        <span className="brand-name">daymark<span className="brand-dot">.</span><small>MAKE ROOM FOR WHAT MATTERS</small></span>
      </a>
      <div className="workspace-switcher"><span className="workspace-avatar">{(user?.name || "D").slice(0, 1).toUpperCase()}</span><span><b>{user?.name?.split(" ")[0] || "My space"}</b><small>Personal workspace</small></span><span className="switch-caret">⌄</span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav className="main-nav" aria-label="Main navigation">
        {navigation.map(({ id, label, icon: Icon }) => <button key={id} className={"nav-item " + (activeView === id ? "active" : "")} onClick={() => onNavigate(id)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{id === "today" && <span className="nav-badge">3</span>}</button>)}
      </nav>
      <div className="sidebar-divider" />
      <div className="category-heading"><span className="nav-label">YOUR CATEGORIES</span><span className="category-add">+</span></div>
      <div className="category-list">
        <button onClick={() => onNavigate("category:Work")}><i className="category-dot work" />Work</button>
        <button onClick={() => onNavigate("category:Personal")}><i className="category-dot personal" />Personal</button>
        <button onClick={() => onNavigate("category:Learning")}><i className="category-dot learning" />Learning</button>
        <button onClick={() => onNavigate("category:Wellbeing")}><i className="category-dot wellbeing" />Wellbeing</button>
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-ai-note"><span className="ai-note-icon">✦</span><div><b>AI workbench</b><small>Turn big ideas into steps</small></div><span className="ai-note-spark">✦</span></div>
        <button className="user-card" onClick={onLogout} title="Sign out"><span className="user-avatar">{(user?.name || "P").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span><span className="user-copy"><b>{user?.name || "Pranav Bondre"}</b><small>{user?.email || "Demo workspace"}</small></span><LogOut size={15} /></button>
        <p className="sidebar-footnote">A little more clarity, every day.</p>
      </div>
    </aside>
  );
}
