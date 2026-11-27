import { saveScan } from "./scanHistory.js";
import { useState } from "react";
import {
  MessageSquare,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Shield,
} from "lucide-react";

import { scanMessage } from "./api";

function MessageScanner() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Please enter a message to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await scanMessage(message.trim());

      if (!data.success) {
        setError(data.error || "Unable to analyze this message.");
          } else {
        setResult(data);

        saveScan({
          type: "MESSAGE",
          target: message.trim(),
          risk: data.risk,
          score: data.score,
          findings: data.findings,
          recommendation: data.recommendation,
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to connect to SENTINEL AI. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const riskClass = result?.risk?.toLowerCase().replace(" ", "-");

  return (
    <div className="scanner-page">
      <section className="scanner-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            THREAT INTELLIGENCE MODULE
          </div>

          <h1>
            Message <span>Detector.</span>
          </h1>

          <p>
            Detect suspicious messages, phishing attempts and social
            engineering tactics before responding.
          </p>
        </div>

        <div className="scanner-status">
          <span className="status-dot online" />
          DETECTION ENGINE ACTIVE
        </div>
      </section>

      <section className="scanner-panel">
        <div className="scanner-panel-heading">
          <div className="scanner-panel-icon">
            <MessageSquare size={21} />
          </div>

          <div>
            <h3>Message security analysis</h3>
            <p>Paste an SMS, WhatsApp message or email text</p>
          </div>
        </div>

        <form onSubmit={handleScan}>
          <label htmlFor="message-input">MESSAGE CONTENT</label>

          <textarea
            id="message-input"
            className="message-textarea"
            placeholder="Paste your suspicious message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={loading}
            maxLength={10000}
          />

          <div className="message-input-footer">
            <span>{message.length}/10,000 characters</span>

            <button type="submit" disabled={loading}>
              {loading ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Search size={18} />
              )}
              {loading ? "Analyzing..." : "Analyze Message"}
            </button>
          </div>

          <p className="scanner-hint">
            <Shield size={14} />
            Your message is analyzed for suspicious language patterns.
          </p>
        </form>

        {error && (
          <div className="scanner-error">
            <XCircle size={18} />
            {error}
          </div>
        )}
      </section>

      {loading && (
        <div className="scanner-loading">
          <LoaderCircle className="spin" size={30} />
          <h3>Analyzing message</h3>
          <p>Inspecting suspicious language and social engineering indicators...</p>
        </div>
      )}

      {result && (
        <section className="scan-results">
          <div className="section-heading">
            <div>
              <h3>Analysis results</h3>
              <p>Message security assessment completed</p>
            </div>
            <span className="live-label">SCAN COMPLETE</span>
          </div>

          <div className={`risk-card ${riskClass}`}>
            <div className="risk-card-top">
              <div>
                <span className="result-label">THREAT ASSESSMENT</span>
                <h2>{result.risk}</h2>
                <p>Message analysis</p>
              </div>

              <div className="score-circle">
                <strong>{result.score}</strong>
                <span>/ 100</span>
              </div>
            </div>

            <div className="score-track">
              <div
                className="score-fill"
                style={{ width: `${result.score}%` }}
              />
            </div>

            <div className="score-caption">
              <span>RISK SCORE</span>
              <span>{result.score}/100</span>
            </div>
          </div>

          <div className="result-details">
            <div className="result-section">
              <div className="result-section-heading">
                <AlertTriangle size={19} />
                <h3>Detection findings</h3>
                <span>{result.findings.length} indicators</span>
              </div>

              {result.findings.length > 0 ? (
                <div className="findings-list">
                  {result.findings.map((finding, index) => (
                    <div className="finding-item" key={index}>
                      <div className="finding-icon">
                        <AlertTriangle size={17} />
                      </div>

                      <div className="finding-content">
                        <strong>{finding.title}</strong>
                        <p>{finding.description}</p>
                      </div>

                      <span className="finding-points">
                        +{finding.points}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-findings">
                  <CheckCircle2 size={20} />
                  No major suspicious patterns detected.
                </div>
              )}
            </div>

            <div className="recommendation-card">
              <div className="recommendation-heading">
                <Shield size={19} />
                <h3>Security recommendation</h3>
              </div>

              <p>{result.recommendation}</p>
            </div>
          </div>

          <div className="scan-disclaimer">
            <AlertTriangle size={16} />
            {result.disclaimer}
          </div>
        </section>
      )}

      {!result && !loading && !error && (
        <div className="scanner-empty">
          <div className="empty-icon">
            <MessageSquare size={31} />
          </div>

          <h3>Ready to analyze</h3>
          <p>
            Paste a suspicious message above to receive a security assessment.
          </p>
        </div>
      )}

      <div className="scanner-footer">
        <span>
          <Shield size={13} /> SENTINEL MESSAGE INTELLIGENCE
        </span>
        <span>RULE-BASED ANALYSIS ENGINE</span>
      </div>
    </div>
  );
}

export default MessageScanner;
