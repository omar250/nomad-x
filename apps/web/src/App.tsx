import { FormEvent, useEffect, useState } from "react";
import {
  BookOpen, Bot, Compass, Database, FileText, GraduationCap,
  LayoutDashboard, Menu, Search, Send, Settings, ShieldCheck, Sparkles,
  Wifi, WifiOff, X,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3333").replace(/\/$/, "");

type ApiState = "checking" | "online" | "offline";
type ChatMessage = { role: "user" | "assistant"; content: string };
type AiStatus = { provider: string; model: string; chatEnabled: boolean };

const modules = [
  { icon: Bot, title: "AI workspace", detail: "Ask, explore and organize ideas", tone: "violet", href: "#ai-workspace", state: "READY" },
  { icon: FileText, title: "My documents", detail: "A future home for your knowledge base", tone: "blue", href: "#modules", state: "IN DEVELOPMENT" },
  { icon: BookOpen, title: "Knowledge library", detail: "Build a library that works offline", tone: "amber", href: "#modules", state: "IN DEVELOPMENT" },
  { icon: GraduationCap, title: "Learning space", detail: "Courses, progress and study tools", tone: "green", href: "#modules", state: "PLANNED" },
  { icon: Compass, title: "Maps & discovery", detail: "Explore places and saved resources", tone: "cyan", href: "#modules", state: "PLANNED" },
  { icon: Database, title: "Connected tools", detail: "A clear view of available services", tone: "pink", href: "#modules", state: "IN DEVELOPMENT" },
];

export default function App() {
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4500);
    Promise.all([
      fetch(`${API_BASE}/health`, { signal: controller.signal }),
      fetch(`${API_BASE}/api/v1/ai/status`, { signal: controller.signal }),
    ])
      .then(async ([health, ai]) => {
        if (!health.ok || !ai.ok) throw new Error("API unavailable");
        const healthData = await health.json() as { status?: string };
        const aiData = await ai.json() as AiStatus;
        setApiState(healthData.status === "ok" ? "online" : "offline");
        setAiStatus(aiData);
      })
      .catch(() => {
        setApiState("offline");
        setAiStatus(null);
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, []);

  const filteredModules = modules.filter((module) =>
    `${module.title} ${module.detail}`.toLowerCase().includes(query.toLowerCase()),
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || chatBusy) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setDraft("");
    setChatError("");
    setChatBusy(true);
    try {
      const response = await fetch(`${API_BASE}/api/v1/ai/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const result = await response.json() as { message?: ChatMessage; message?: string; error?: string };
      if (!response.ok || !result.message || typeof result.message === "string") {
        throw new Error(typeof result.message === "string" ? result.message : result.error ?? "The AI request failed.");
      }
      setMessages((current) => [...current, result.message as ChatMessage]);
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "Could not reach the AI service.");
    } finally {
      setChatBusy(false);
    }
  }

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
          <a className="nav-link" href="#ai-workspace"><Bot size={18} /> AI workspace</a>
          <a className="nav-link" href="#modules"><BookOpen size={18} /> Library</a>
          <a className="nav-link" href="#modules"><GraduationCap size={18} /> Learning</a>
          <a className="nav-link" href="#modules"><Compass size={18} /> Explore</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="privacy-card"><ShieldCheck size={18} /><div><b>Your space, your data</b><small>Provider keys stay on the API server</small></div></div>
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
            <a className="primary-button" href="#ai-workspace">Open AI workspace <span>↗</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="planet"><Sparkles size={40} /></div>
            <div className="float-card float-top"><BookOpen size={17} /><span>Knowledge</span></div>
            <div className="float-card float-bottom"><GraduationCap size={17} /><span>Learning</span></div>
          </div>
        </section>

        <section className="ai-panel" id="ai-workspace">
          <div className="ai-heading">
            <div><div className="eyebrow">YOUR AI ASSISTANT</div><h2>AI workspace</h2><p>Chat through your configured OpenAI-compatible provider or local Ollama server.</p></div>
            <div className={`ai-model-pill ${aiStatus?.chatEnabled ? "ready" : ""}`}><span />{aiStatus ? aiStatus.model : "Checking model"}</div>
          </div>
          <div className="chat-window" aria-live="polite">
            {messages.length === 0 && <div className="chat-welcome"><div className="module-icon violet"><Sparkles size={21} /></div><b>Start with a question</b><p>Ask for an explanation, an idea, a summary, or help planning what to learn next.</p></div>}
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}>
                <span>{message.role === "user" ? "YOU" : "NOMAD AI"}</span>
                <p>{message.content}</p>
              </div>
            ))}
            {chatBusy && <div className="chat-message assistant"><span>NOMAD AI</span><p className="typing">Thinking…</p></div>}
          </div>
          {chatError && <div className="chat-error" role="alert">{chatError}</div>}
          <form className="chat-composer" onSubmit={sendMessage}>
            <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask NOMAD AI anything…" aria-label="Message NOMAD AI" maxLength={8000} disabled={chatBusy || apiState !== "online"} />
            <button type="submit" disabled={chatBusy || !draft.trim() || apiState !== "online"} aria-label="Send message"><Send size={17} /></button>
          </form>
          <div className="chat-footnote">{aiStatus ? `Provider: ${aiStatus.provider} · Model: ${aiStatus.model}` : "Connect the API to enable chat"} · Provider credentials are never sent to this browser.</div>
        </section>

        <section className="section-heading" id="modules">
          <div><div className="eyebrow">GET STARTED</div><h2>Your workspace</h2><p>Explore the modules as they become available.</p></div>
          <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a workspace..." aria-label="Find a workspace" /></label>
        </section>

        <section className="module-grid">
          {filteredModules.map(({ icon: Icon, title, detail, tone, href, state }) => (
            <a className="module-card" href={href} key={title}>
              <div className={`module-icon ${tone}`}><Icon size={21} /></div>
              <h3>{title}</h3><p>{detail}</p>
              <span className="card-arrow" aria-hidden="true">↗</span>
              <span className="module-status">{state}</span>
            </a>
          ))}
          {filteredModules.length === 0 && <p className="empty-state">No workspace matches “{query}”. Try another search.</p>}
        </section>

        <footer><span>NOMAD X</span><span>Independent project · Built for curious minds</span></footer>
      </main>
    </div>
  );
}
