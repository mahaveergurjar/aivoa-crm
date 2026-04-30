import { Activity, Brain, Menu } from "lucide-react";

export default function Header({ activeTab, setActiveTab }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-icon">
            <Brain size={22} />
          </div>
          <div>
            <span className="brand-name">Aivoa CRM</span>
            <span className="brand-tagline">HCP Intelligence Platform</span>
          </div>
        </div>

        <nav className="header-nav">
          <button
            className={`nav-btn ${activeTab === "form" ? "nav-btn--active" : ""}`}
            onClick={() => setActiveTab("form")}
            id="tab-structured-form"
          >
            <Activity size={15} />
            Log Interaction
          </button>
          <button
            className={`nav-btn ${activeTab === "chat" ? "nav-btn--active" : ""}`}
            onClick={() => setActiveTab("chat")}
            id="tab-ai-chat"
          >
            <Brain size={15} />
            AI Assistant
          </button>
        </nav>

        <div className="header-badge">
          <span className="badge badge--online">● Live</span>
          <span className="badge badge--model">llama-3.1-8b</span>
        </div>
      </div>
    </header>
  );
}
