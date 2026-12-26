import { useEffect, useState } from "react";
import {
  BookOpen, Bot, Compass, Database, FileText, GraduationCap,
  LayoutDashboard, Menu, Search, Settings, ShieldCheck, Sparkles,
  Wifi, WifiOff, X,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3333").replace(/\/$/, "");

type ApiState = "checking" | "online" | "offline";

const modules = [
  { icon: Bot, title: "AI workspace", detail: "Ask, explore and organize ideas", tone: "violet" },
  { icon: FileText, title: "My documents", detail: "A future home for your knowledge base", tone: "blue" },
  { icon: BookOpen, title: "Knowledge library", detail: "Build a library that works offline", tone: "amber" },
  { icon: GraduationCap, title: "Learning space", detail: "Courses, progress and study tools", tone: "green" },
  { icon: Compass, title: "Maps & discovery", detail: "Explore places and saved resources", tone: "cyan" },
  { icon: Database, title: "Connected tools", detail: "A clear view of available services", tone: "pink" },
];

export default function App() {
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4500);
    fetch(`${API_BASE}/health`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("API unavailable");
        return response.json() as Promise<{ status?: string }>;
      })
      .then((data) => setApiState(data.status === "ok" ? "online" : "offline"))
      .catch(() => setApiState("offline"))
      .finally(() => window.clearTimeout(timeout));
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  const filteredModules = modules.filter((module) =>
    `${module.title} ${module.detail}`.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={20} /></div>
          <div><strong>NOMAD <span>X</span></strong><small>KNOWLEDGE, WITHOUT BORDERS</small></div>
          <button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          <a className="nav-link active" href="#overview"><LayoutDashboard size={18} /> Overview</a>
          <a className="nav-link" href="#modules"><Bot size={18} /> AI workspace</a>
          <a className="nav-link" href="#modules"><BookOpen size={18} /> Library</a>
          <a className="nav-link" href="#modules"><GraduationCap size={18} /> Learning</a>
          <a className="nav-link" href="#modules"><Compass size={18} /> Explore</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={18} /><div><b>Your space, your data</b><small>Privacy-first foundations</small></div></div>
          <a className="nav-link" href="#settings"><Settings size={18} /> Settings</a>
          <div className="profile"><div className="avatar">N</div><div><b>Nomad explorer</b><small>Personal workspace</small></div></div>
        </div>
      </aside>

      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-content" id="overview">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className={`connection ${apiState}`}>
            {apiState === "online" ? <Wifi size={15} /> : <WifiOff size={15} />}
            {apiState === "checking" ? "Checking API" : apiState === "online" ? "API connected" : "API not connected"}
          </div>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR KNOWLEDGE, CONNECTED</div>
            <h1>A world of knowledge.<br /><em>One space.</em></h1>
            <p>Bring your ideas, learning resources and digital tools together in a calm, private workspace.</p>
            <a className="primary-button" href="#modules">Explore your workspace <span>↗</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="planet"><Sparkles size={40} /></div>
            <div className="float-card float-top"><BookOpen size={17} /><span>Knowledge</span></div>
            <div className="float-card float-bottom"><GraduationCap size={17} /><span>Learning</span></div>
          </div>
        </section>

        <section className="section-heading" id="modules">
          <div><div className="eyebrow">GET STARTED</div><h2>Your workspace</h2><p>Choose a space to start exploring.</p></div>
          <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a workspace..." aria-label="Find a workspace" /></label>
        </section>

        <section className="module-grid">
          {filteredModules.map(({ icon: Icon, title, detail, tone }) => (
            <article className="module-card" key={title}>
              <div className={`module-icon ${tone}`}><Icon size={21} /></div>
              <h3>{title}</h3><p>{detail}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
              <span className="module-status">FOUNDATION</span>
            </article>
          ))}
          {filteredModules.length === 0 && <p className="empty-state">No workspace matches “{query}”. Try another search.</p>}
        </section>

        <footer><span>NOMAD X</span><span>Independent project · Built for curious minds</span></footer>
      </main>
    </div>
  );
}
