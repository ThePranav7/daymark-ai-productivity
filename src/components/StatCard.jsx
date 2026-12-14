import { ArrowUpRight } from "lucide-react";

export default function StatCard({ label, value, caption, icon: Icon, accent = "sage", trend }) {
  return <article className={"stat-card stat-" + accent}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={17} strokeWidth={1.8} /></span></div><div className="stat-main"><strong>{value}</strong>{trend && <span className="stat-trend"><ArrowUpRight size={12} /> {trend}</span>}</div><p>{caption}</p></article>;
}
