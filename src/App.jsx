import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp, Clock3, Code2, Command, FileCode2, FolderGit2, Gauge, Github, Laptop2, Pause, Play, Radio, RefreshCw, Settings2, ShieldCheck, Square, Terminal, Zap } from "lucide-react";

const LANGUAGES = ["Python", "JavaScript", "TypeScript", "Rust", "Java", "HTML"];
const SAMPLES = {
  Python: `from dataclasses import dataclass\nfrom typing import Iterable\n\n@dataclass\nclass Task:\n    title: str\n    completed: bool = False\n\ndef summarize(tasks: Iterable[Task]) -> dict:\n    items = list(tasks)\n    total = len(items)\n    done = sum(task.completed for task in items)\n    return {"total": total, "completed": done}\n\nif __name__ == "__main__":\n    print("Workspace ready")`,
  JavaScript: `const createQueue = () => {\n  const items = [];\n\n  return {\n    push: (value) => items.push(value),\n    next: () => items.shift() ?? null,\n    get size() { return items.length; },\n  };\n};\n\nconst queue = createQueue();\nqueue.push({ id: crypto.randomUUID(), state: "ready" });\nconsole.log("Queue size:", queue.size);`,
  TypeScript: `type Status = "idle" | "running" | "complete";\n\ninterface Job {\n  id: string;\n  label: string;\n  status: Status;\n}\n\nfunction updateJob(job: Job, status: Status): Job {\n  return { ...job, status };\n}\n\nconst current: Job = {\n  id: "job-042",\n  label: "Build workspace",\n  status: "idle",\n};\n\nconsole.info(updateJob(current, "running"));`,
  Rust: `use std::collections::VecDeque;\n\n#[derive(Debug)]\nstruct WorkItem {\n    id: u64,\n    label: String,\n}\n\nfn drain(queue: &mut VecDeque<WorkItem>) -> Option<WorkItem> {\n    queue.pop_front()\n}\n\nfn main() {\n    let mut queue = VecDeque::new();\n    queue.push_back(WorkItem {\n        id: 42,\n        label: String::from("compile"),\n    });\n    println!("Next item: {:?}", drain(&mut queue));\n}`,
  Java: `import java.util.ArrayList;\nimport java.util.List;\n\nrecord Note(String title, boolean pinned) {}\n\npublic class Workspace {\n    public static void main(String[] args) {\n        List<Note> notes = new ArrayList<>();\n        notes.add(new Note("Review changes", true));\n        notes.add(new Note("Ship release", false));\n\n        notes.stream()\n            .filter(Note::pinned)\n            .forEach(System.out::println);\n    }\n}`,
  HTML: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1" />\n    <title>Workspace</title>\n  </head>\n  <body>\n    <main class="workspace">\n      <p class="eyebrow">GHOSTCODER / LAB</p>\n      <h1>Make room for focus.</h1>\n      <button type="button">Open workspace</button>\n    </main>\n  </body>\n</html>`
};
const INITIAL_EVENTS = [
  {time:"21:42:08",title:"Workspace initialized",detail:"GhostCoder dashboard is ready",kind:"ok"},
  {time:"21:41:52",title:"Agent connection pending",detail:"Waiting for localhost:8765",kind:"wait"},
  {time:"21:40:11",title:"Safety checks enabled",detail:"Preview-first · scoped Git commits",kind:"ok"}
];

function App() {
  const [language, setLanguage] = useState("Python");
  const [tab, setTab] = useState("editor");
  const [speed, setSpeed] = useState(62);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [agent, setAgent] = useState("checking");
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [code, setCode] = useState(SAMPLES.Python);
  const [activeNav, setActiveNav] = useState("Overview");
  const [toast, setToast] = useState("");
  const [autoCommit, setAutoCommit] = useState(true);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8765/health", { signal: AbortSignal.timeout(1200) });
        if (alive) setAgent(response.ok ? "online" : "offline");
      } catch { if (alive) setAgent("offline"); }
    };
    check();
    const timer = window.setInterval(check, 10000);
    return () => { alive = false; window.clearInterval(timer); };
  }, []);

  useEffect(() => { setCode(SAMPLES[language]); }, [language]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const lines = useMemo(() => code.split("\n"), [code]);
  const notify = (message) => setToast(message);
  const startAgent = async (action) => {
    try {
      const response = await fetch(`http://127.0.0.1:8765/${action}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, speed, mode: "preview" }),
        signal: AbortSignal.timeout(2500)
      });
      if (!response.ok) throw new Error("Agent rejected the request");
      setRunning(action !== "stop");
      setPaused(action === "pause");
      setEvents((old) => [{time:new Date().toLocaleTimeString("en-GB"),title:`Agent ${action} requested`,detail:`Language: ${language} · Preview mode`,kind:"ok"},...old].slice(0,5));
      notify(`Agent ${action} signal sent`);
    } catch {
      notify("Desktop agent is offline — start it to enable controls.");
    }
  };
  const changeLanguage = (value) => { setLanguage(value); setCode(SAMPLES[value]); };
  const copyCode = async () => {
    try { await navigator.clipboard.writeText(code); notify("Code copied to clipboard"); }
    catch { notify("Clipboard access unavailable in this browser"); }
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><span>◉</span></div><div><b>ghostcoder</b><small>THE TYPING STUDIO</small></div></div>
      <div className="workspace-switch"><div className="workspace-icon"><Code2 size={17}/></div><div><b>Personal workspace</b><small>Local environment</small></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{[["Overview",Command],["Editor",FileCode2],["Agent",Bot],["Git activity",FolderGit2]].map(([label,Icon])=><button key={label} className={activeNav===label?"nav-item active":"nav-item"} onClick={()=>{setActiveNav(label); if(label==="Editor")setTab("editor"); if(label==="Git activity")setTab("activity");}}><Icon size={17}/><span>{label}</span>{label==="Agent"&&<i className={agent==="online"?"dot online":"dot"}/>}</button>)}</nav>
      <div className="nav-label tools-label">PREFERENCES</div>
      <button className="nav-item" onClick={()=>notify("Settings panel is coming in the next build")}><Settings2 size={17}/><span>Settings</span></button>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Get the local agent connected in a few steps.</p><button onClick={()=>notify("See desktop/README.md for agent setup")}>Setup guide <ArrowUpRight size={13}/></button></div>
        <div className="profile"><div className="avatar">GC</div><div><b>GhostCoder</b><small>Local operator</small></div><div className="profile-menu">···</div></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="crumb"><span>Workspace</span><b>/</b><strong>{activeNav}</strong></div><div className="top-actions"><div className="agent-pill"><i className={agent==="online"?"dot online":"dot"}/>{agent==="online"?"Agent connected":agent==="checking"?"Checking agent":"Agent offline"}</div><button className="icon-btn" title="Refresh agent status" onClick={()=>{setAgent("checking");fetch("http://127.0.0.1:8765/health").then(r=>setAgent(r.ok?"online":"offline")).catch(()=>setAgent("offline"));}}><RefreshCw size={16}/></button><div className="top-avatar">A</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR CREATIVE WORKSPACE</div><h1>Good evening<span className="green-dot">.</span></h1><p className="subtitle">A little momentum goes a long way. Your studio is ready.</p></div><div className="date-chip"><Clock3 size={15}/>{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short"})}</div></section>
        <section className="metrics">
          <div className="metric-card"><div className="metric-top"><span>AGENT STATUS</span><div className="metric-icon"><Radio size={16}/></div></div><div className="metric-value">{agent==="online"?"Connected":agent==="checking"?"Checking":"Offline"}</div><div className="metric-foot"><span className={agent==="online"?"positive":"muted"}><i className={agent==="online"?"dot online":"dot"}/>{agent==="online"?"Local bridge active":"Waiting for desktop bridge"}</span></div></div>
          <div className="metric-card"><div className="metric-top"><span>TYPE SPEED</span><div className="metric-icon"><Gauge size={16}/></div></div><div className="metric-value">{speed}<em> WPM</em></div><div className="metric-foot"><span className="positive"><ArrowUpRight size={13}/> Human-paced target</span></div></div>
          <div className="metric-card"><div className="metric-top"><span>SESSION MODE</span><div className="metric-icon"><ShieldCheck size={16}/></div></div><div className="metric-value">Preview</div><div className="metric-foot"><span className="positive"><Check size={13}/> Safe by default</span></div></div>
          <div className="metric-card"><div className="metric-top"><span>NEXT GIT COMMIT</span><div className="metric-icon"><FolderGit2 size={16}/></div></div><div className="metric-value">{autoCommit?"60 min":"Paused"}</div><div className="metric-foot"><span className="muted">Scoped output only</span></div></div>
        </section>

        <section className="studio-section">
          <div className="section-heading"><div><div className="eyebrow">LIVE WORKSPACE</div><h2>Typing studio</h2></div><div className="studio-actions"><span className="mode-label"><span className="pulse"/> PREVIEW MODE</span><button className="ghost-btn" onClick={copyCode}>Copy code</button></div></div>
          <div className="studio-card">
            <div className="editor-toolbar"><div className="editor-tabs"><button className={tab==="editor"?"editor-tab selected":"editor-tab"} onClick={()=>setTab("editor")}><FileCode2 size={15}/> scratch.{language==="Python"?"py":language==="Rust"?"rs":language==="Java"?"java":language==="HTML"?"html":language==="TypeScript"?"ts":"js"} <span className="unsaved-dot"/></button><button className={tab==="activity"?"editor-tab selected":"editor-tab"} onClick={()=>setTab("activity")}><Activity size={14}/> Activity</button></div><div className="editor-tools"><span className="language-label">LANGUAGE</span><select value={language} onChange={e=>changeLanguage(e.target.value)}>{LANGUAGES.map(l=><option key={l}>{l}</option>)}</select></div></div>
            {tab==="editor"?<div className="code-area"><div className="line-numbers">{lines.map((_,i)=><span key={i}>{String(i+1).padStart(2,"0")}</span>)}</div><pre className="code-content"><code>{lines.map((line,i)=><span key={i} className="code-line">{line || " "}</span>)}</code></pre><div className="editor-watermark">GHOSTCODER <span>●</span></div></div>:<div className="activity-list">{events.map((event,i)=><div className="activity-row" key={i}><div className={event.kind==="ok"?"event-icon ok":"event-icon wait"}>{event.kind==="ok"?<Check size={14}/>:<Clock3 size={14}/>}</div><div><b>{event.title}</b><p>{event.detail}</p></div><time>{event.time}</time></div>)}</div>}
            <div className="editor-footer"><div><span className="footer-dot"/> UTF-8</div><div>{language} <span className="footer-sep">·</span> {lines.length} lines <span className="footer-sep">·</span> Preview only</div></div>
          </div>
        </section>

        <section className="control-grid">
          <div className="control-card"><div className="card-heading"><div><div className="eyebrow">AGENT CONTROL</div><h3>Session controls</h3></div><div className="control-badge"><span className="pulse"/> READY</div></div><div className="speed-row"><div><span>Typing pace</span><strong>{speed} <small>WPM</small></strong></div><span className="speed-hint">Human-like rhythm</span></div><input className="speed-slider" type="range" min="20" max="120" value={speed} onChange={e=>setSpeed(Number(e.target.value))} style={{"--progress":((speed-20)/100*100)+"%"}}/><div className="range-labels"><span>20 WPM</span><span>120 WPM</span></div><div className="control-buttons"><button className="start-btn" onClick={()=>startAgent("start")}><Play size={15} fill="currentColor"/> Start session</button><button className="square-btn" onClick={()=>startAgent("pause")} title="Pause"><Pause size={15}/></button><button className="square-btn" onClick={()=>startAgent("stop")} title="Stop"><Square size={14}/></button></div><p className="micro-note"><ShieldCheck size={13}/> Agent controls require the local desktop bridge.</p></div>
          <div className="control-card git-card"><div className="card-heading"><div><div className="eyebrow">VERSION CONTROL</div><h3>Git automation</h3></div><div className="git-icon"><Github size={17}/></div></div><div className="git-status"><div className="git-branch"><div className="branch-icon"><FolderGit2 size={16}/></div><div><b>ghostcoder-generated</b><small>Dedicated output branch</small></div></div><span className="enabled-tag">{autoCommit?"ENABLED":"PAUSED"}</span></div><div className="commit-row"><div><b>Automatic commits</b><small>Every 60 minutes · local repository</small></div><button className={autoCommit?"toggle on":"toggle"} onClick={()=>setAutoCommit(!autoCommit)} aria-label="Toggle automatic commits"><span/></button></div><div className="git-note"><ShieldCheck size={14}/> Only the configured generated-output file is staged. Unrelated changes stay untouched.</div><button className="manage-btn" onClick={()=>notify("Configure repository path in the desktop agent settings")}>Configure repository <ArrowUpRight size={14}/></button></div>
        </section>
        <footer className="footer"><span>GHOSTCODER <span className="footer-dot"/> BUILT FOR FLOW</span><span>Local-first · No cloud code upload</span></footer>
      </div>
    </main>
    {toast&&<div className="toast"><Check size={15}/>{toast}</div>}
  </div>;
}

export default App;
