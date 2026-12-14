import { useState } from "react";
import { ArrowRight, Check, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { api, isDemoMode, setToken } from "../api.js";
import { saveSession } from "../demoStore.js";

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault(); setError(""); setPending(true);
    try {
      if (isDemoMode) {
        if (!email.trim() || !password) throw new Error("Enter an email and password to continue.");
        const display = name.trim() || email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        onAuthenticated(saveSession({ id: "demo:" + email.toLowerCase(), name: display || "Daymark guest", email: email.toLowerCase(), demo: true }));
      } else {
        const result = mode === "register" ? await api.register({ name: name.trim(), email: email.trim(), password }) : await api.login({ email: email.trim(), password });
        setToken(result.token); onAuthenticated(result.user);
      }
    } catch (err) { setError(err.message || "Could not sign in. Please try again."); }
    finally { setPending(false); }
  }

  function enterDemo() {
    onAuthenticated(saveSession({ id: "demo:pranav", name: "Pranav Bondre", email: "demo@daymark.app", demo: true }));
  }

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <a className="brand-lockup auth-brand" href="#home"><span className="brand-mark"><span /></span><span className="brand-name">daymark<span className="brand-dot">.</span><small>MAKE ROOM FOR WHAT MATTERS</small></span></a>
        <div className="auth-story-copy"><p className="eyebrow light"><Sparkles size={14} /> YOUR DAY, WITH A LITTLE MORE CLARITY</p><h1>Make room for <span>what matters.</span></h1><p>Keep the important work moving, one clear next step at a time.</p><div className="auth-proof"><span><Check size={14} /> Thoughtful task planning</span><span><Check size={14} /> AI-assisted next steps</span><span><Check size={14} /> Your data stays yours</span></div></div>
        <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" /><div className="auth-orbit orbit-three" />
        <div className="auth-story-footer"><span>DAYMARK / PRODUCTIVITY, WITH INTENTION</span><span>01 — 04</span></div>
      </section>
      <section className="auth-form-side"><div className="auth-form-wrap">
        <p className="form-kicker">A CLEARER KIND OF TO-DO LIST</p><h2>{mode === "register" ? "Create your space" : "Welcome back"}</h2><p className="auth-subtitle">{mode === "register" ? "Start with a small step. Build a better day from there." : "Sign in and pick up right where you left off."}</p>
        {isDemoMode && <button className="demo-entry" onClick={enterDemo}><span className="demo-entry-icon"><Sparkles size={18} /></span><span><b>Enter demo workspace</b><small>Explore with sample tasks. No account needed.</small></span><ArrowRight size={16} /></button>}
        <div className="or-divider"><span>OR {isDemoMode ? "USE YOUR EMAIL" : "CONTINUE WITH EMAIL"}</span></div>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && <label className="field-label">Your name<div className="input-wrap"><span className="input-icon">✦</span><input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex Morgan" minLength={2} maxLength={80} required /></div></label>}
          <label className="field-label">Email address<div className="input-wrap"><Mail size={17} className="input-icon" /><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required /></div></label>
          <label className="field-label">Password<div className="input-wrap"><LockKeyhole size={17} className="input-icon" /><input type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={128} placeholder="At least 8 characters" required /></div></label>
          {error && <div role="alert" className="form-error">{error}</div>}
          <button className="button-primary auth-submit" disabled={pending}>{pending ? <span className="spinner" /> : <>{mode === "register" ? "Create account" : "Sign in"}<ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">{mode === "register" ? "Already have an account?" : "New to Daymark?"} <button onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}>{mode === "register" ? "Sign in" : "Create an account"}</button></p>
        <p className="auth-privacy">{isDemoMode ? "Demo mode stores your sample workspace in this browser only." : "Your password is hashed before it is stored. Keep your sign-in details private."}</p>
      </div></section>
    </main>
  );
}
