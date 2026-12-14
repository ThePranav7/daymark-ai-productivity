import { useState } from "react";
import { ArrowRight, Lightbulb, LoaderCircle, Sparkles, WandSparkles } from "lucide-react";
import { api } from "../api.js";

export default function AiAssistant({ onCreateTask }) {
  const [idea, setIdea] = useState("");
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate(event) {
    event?.preventDefault();
    if (idea.trim().length < 3) { setError("Add a goal or project to get a useful starting point."); return; }
    setLoading(true); setError("");
    try {
      const result = await api.assist({ title: idea.trim(), mode: "breakdown" });
      setSuggestion(result.suggestion);
    } catch (err) { setError(err.message || "The assistant is unavailable."); }
    finally { setLoading(false); }
  }

  return <section className="assistant-card"><div className="assistant-top"><span className="assistant-icon"><Sparkles size={17} /></span><span className="assistant-badge">DAYMARK AI <i /></span><button className="assistant-expand" aria-label="AI assistant"><ArrowRight size={15} /></button></div>
    <h3>Make the big thing<br /><em>feel smaller.</em></h3><p className="assistant-copy">Tell me what you're working on. I'll help you find a clear first step.</p>
    <form className="assistant-form" onSubmit={generate}><input value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="e.g. Plan my product launch" aria-label="Describe a goal for the AI assistant" /><button type="submit" disabled={loading} aria-label="Generate task steps">{loading ? <LoaderCircle size={16} className="spin" /> : <WandSparkles size={16} />}</button></form>
    <div className="assistant-hints"><span>TRY</span><button onClick={() => { setIdea("Prepare for a product launch"); setSuggestion(null); setError(""); }}>Product launch</button><button onClick={() => { setIdea("Refresh my portfolio"); setSuggestion(null); setError(""); }}>Portfolio refresh</button></div>
    {error && <p className="assistant-error" role="alert">{error}</p>}
    {suggestion ? <div className="suggestion-list"><div className="suggestion-heading"><span><Lightbulb size={14} /> A place to start</span><small>MOCK AI</small></div>{suggestion.steps.slice(0, 4).map((step, index) => <button key={step.title} className="suggestion-step" onClick={() => onCreateTask(step.title)}><span className="suggestion-index">0{index + 1}</span><span>{step.title}</span><span className="suggestion-add">+</span></button>)}<p className="assistant-disclaimer">{suggestion.note}</p></div> : <div className="assistant-foot"><span className="foot-glint">✦</span><span>Thoughtful suggestions, ready when you are.</span></div>}
  </section>;
}
