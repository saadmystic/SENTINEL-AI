import ScanHistory from "./ScanHistory.jsx";
import { useEffect, useState } from "react";
import {
  Shield,
  LayoutDashboard,
  Link,
  MessageSquareWarning,
  Bot,
  History,
  Settings,
  Bell,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  ScanLine,
  ChevronRight,
  CircleHelp,
  Menu,
  LockKeyhole,
} from "lucide-react";

import { getSystemHealth } from "./api";
import URLScanner from "./URLScanner";
import "./App.css";
import MessageScanner from "./MessageScanner";
import Assistant from "./Assistant";
import { getScanHistory } from "./scanHistory.js";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "URL Scanner", icon: Link },
  { name: "Message Scanner", icon: MessageSquareWarning },
  { name: "AI Assistant", icon: Bot },
  { name: "Scan History", icon: History },
];

function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const data = await getSystemHealth();
        setHealth(data);
      } catch (error) {
        console.error("Backend connection failed:", error);
        setHealth(null);
      } finally {
        setLoading(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 15000);

    return () => clearInterval(interval);
  }, []);

  const online = health?.status === "operational";
  const scans = getScanHistory();

const totalScans = scans.length;

const threatsDetected = scans.filter(
  (scan) =>
    scan.risk === "HIGH RISK" ||
    scan.risk === "SUSPICIOUS"
).length;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Shield size={23} />
          </div>
          <div>
            <h2>SENTINEL<span>.</span></h2>
            <p>SECURITY INTELLIGENCE</p>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {activePage === item.name && (
                  <span className="active-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <CircleHelp size={18} />
            <span>Security Center</span>
            <ChevronRight size={15} />
          </div>

          <div className="profile">
            <div className="profile-avatar">S</div>
            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Local workspace</span>
            </div>
            <Settings size={18} className="profile-settings" />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <ChevronRight size={14} />{" "}
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className={`status-dot ${online ? "online" : ""}`} />
              {loading ? "Connecting" : online ? "All systems operational" : "Backend offline"}
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
              <span className="notification-dot" />
            </button>
            <div className="top-avatar">S</div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <div className="dashboard">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  CYBERSECURITY INTELLIGENCE PLATFORM
                </div>
                <h1>Security <span>Overview.</span></h1>
                <p>
                  Monitor threats, analyze suspicious activity, and stay
                  one step ahead of cybercriminals.
                </p>
              </div>

              <div className="date-label">
                <Activity size={15} />
                LIVE SYSTEM MONITORING
              </div>
            </section>

            <section className="hero-panel">
              <div className="hero-content">
                <div className="hero-tag">
                  <ShieldCheck size={15} /> SENTINEL PROTECTION
                </div>
                <h2>Your digital world,<br />under protection.</h2>
                <p>
                  Intelligent security analysis for suspicious links,
                  phishing messages, and online threats.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage("URL Scanner")}
                >
                  Start security scan <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="hero-visual">
                <div className="radar radar-one" />
                <div className="radar radar-two" />
                <div className="radar radar-three" />
                <div className="radar-core">
                  <Shield size={55} strokeWidth={1.2} />
                  <span />
                </div>
                <div className="radar-caption">
                  <span className="status-dot online" /> SYSTEM ACTIVE
                </div>
              </div>
            </section>

            <section className="section-heading">
              <div>
                <h3>Security analytics</h3>
                <p>Your security activity at a glance</p>
              </div>
              <span className="live-label">LIVE DATA</span>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total scans</span>
                  <div className="stat-icon red"><ScanLine size={19} /></div>
                </div>
                <h2>{totalScans}</h2>
<p>
  {totalScans === 0
    ? "No scans performed yet"
    : "Scans recorded"}
</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Threats detected</span>
                  <div className="stat-icon orange"><Shield size={19} /></div>
                </div>
                <h2>{threatsDetected}</h2>
<p>
  {threatsDetected === 0
    ? "No threats detected yet"
    : "Potential threats flagged"}
</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>System status</span>
                  <div className="stat-icon green"><Activity size={19} /></div>
                </div>
                <h2 className="status-value">
                  {loading ? "..." : online ? "Online" : "Offline"}
                </h2>
                <p>{online ? "Backend connected" : "Connection unavailable"}</p>
              </div>
            </section>

            <section className="section-heading tools-heading">
              <div>
                <h3>Intelligence tools</h3>
                <p>Choose a security module to get started</p>
              </div>
            </section>

            <section className="tools-grid">
              <button
                className="tool-card"
                onClick={() => setActivePage("URL Scanner")}
              >
                <div className="tool-icon red"><Link size={21} /></div>
                <div className="tool-arrow"><ArrowUpRight size={18} /></div>
                <h4>URL Scanner</h4>
                <p>Analyze suspicious links and identify potential phishing indicators.</p>
                <span>OPEN SCANNER <ChevronRight size={14} /></span>
              </button>

              <button
                className="tool-card"
                onClick={() => setActivePage("Message Scanner")}
              >
                <div className="tool-icon orange"><MessageSquareWarning size={21} /></div>
                <div className="tool-arrow"><ArrowUpRight size={18} /></div>
                <h4>Message Detector</h4>
                <p>Inspect suspicious SMS, emails, and messages for scam patterns.</p>
                <span>ANALYZE MESSAGE <ChevronRight size={14} /></span>
              </button>

              <button
                className="tool-card"
                onClick={() => setActivePage("AI Assistant")}
              >
                <div className="tool-icon purple"><Bot size={21} /></div>
                <div className="tool-arrow"><ArrowUpRight size={18} /></div>
                <h4>AI Assistant</h4>
                <p>Get intelligent guidance about cybersecurity and online safety.</p>
                <span>ASK SENTINEL <ChevronRight size={14} /></span>
              </button>
            </section>
            <section className="section-heading tools-heading">
  <div>
    <h3>Recent scans</h3>
    <p>Your latest security assessments</p>
  </div>

  <button
    className="history-clear-button"
    onClick={() => setActivePage("Scan History")}
  >
    View all <ArrowUpRight size={15} />
  </button>
</section>

<section className="history-list">
  {scans.length === 0 ? (
    <div className="scanner-empty">
      <p>No recent scans available.</p>
    </div>
  ) : (
    scans.slice(0, 3).map((scan) => (
      <article className="history-card" key={scan.id}>
        <div className="history-card-top">
          <div className="history-type">
            {scan.type} SCAN
          </div>

          <span
            className={`history-risk ${
              scan.risk?.toLowerCase().replace(" ", "-")
            }`}
          >
            {scan.risk}
          </span>
        </div>

        <h3>{scan.target}</h3>

        <div className="history-meta">
          <span>Score: {scan.score}/100</span>
          <span>
            {new Date(scan.timestamp).toLocaleString()}
          </span>
        </div>
      </article>
    ))
  )}
</section>

            <footer className="dashboard-footer">
              <span><LockKeyhole size={13} /> SENTINEL AI v1.0.0</span>
              <span>BUILT FOR A SAFER DIGITAL WORLD</span>
            </footer>
          </div>
                        ) : activePage === "URL Scanner" ? (
          <URLScanner />
        ) : activePage === "Message Scanner" ? (
  <MessageScanner />
) : activePage === "AI Assistant" ? (
  <Assistant />
) : activePage === "Scan History" ? (
  <ScanHistory />
) : (
  <div className="module-placeholder">
            <div className="placeholder-icon"><Shield size={34} /></div>
            <span className="eyebrow">SENTINEL INTELLIGENCE MODULE</span>
            <h1>{activePage}<span>.</span></h1>
            <p>
              This module is part of the SENTINEL workspace.
              We're building its functionality next.
            </p>
            <button
              className="primary-button"
              onClick={() => setActivePage("Overview")}
            >
              Back to overview <ArrowUpRight size={17} />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
