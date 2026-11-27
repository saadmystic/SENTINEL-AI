import { saveScan } from "./scanHistory.js";
import { useState } from "react";
import {
  Globe,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Shield,
} from "lucide-react";

import { scanURL } from "./api";

function URLScanner() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();

    if (!url.trim()) {
      setError("Please enter a URL to scan.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await scanURL(url.trim());

      if (!data.success) {
        setError(data.error || "Unable to analyze this URL.");
            } else {
        setResult(data);

        saveScan({
          type: "URL",
          target: data.url || url.trim(),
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
          <h1>URL <span>Scanner.</span></h1>
          <p>
            Analyze suspicious links and identify potential phishing
            indicators before interacting with them.
          </p>
        </div>

        <div className="scanner-status">
          <span className="status-dot online" />
          SCANNER ENGINE ACTIVE
        </div>
      </section>

      <section className="scanner-panel">
        <div className="scanner-panel-heading">
          <div className="scanner-panel-icon">
            <Globe size={21} />
          </div>
          <div>
            <h3>Website security analysis</h3>
            <p>Enter a URL to begin threat detection</p>
          </div>
        </div>

        <form onSubmit={handleScan}>
          <label htmlFor="url-input">TARGET URL</label>

          <div className="url-input-wrapper">
            <Globe size={19} />
            <input
              id="url-input"
              type="text"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading}>
              {loading ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Search size={18} />
              )}
              {loading ? "Analyzing..." : "Scan URL"}
            </button>
          </div>

          <p className="scanner-hint">
            <Shield size={14} />
            URLs are analyzed without opening the destination website.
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
          <h3>Analyzing target URL</h3>
          <p>Inspecting URL patterns and suspicious indicators...</p>
        </div>
      )}

      {result && (
        <section className="scan-results">
          <div className="section-heading">
            <div>
              <h3>Analysis results</h3>
              <p>Security assessment completed</p>
            </div>
            <span className="live-label">SCAN COMPLETE</span>
          </div>

          <div className={`risk-card ${riskClass}`}>
            <div className="risk-card-top">
              <div>
                <span className="result-label">THREAT ASSESSMENT</span>
                <h2>{result.risk}</h2>
                <p>{result.hostname}</p>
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
                  No suspicious URL patterns detected.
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
            <Globe size={31} />
          </div>
          <h3>Ready to analyze</h3>
          <p>
            Enter a suspicious URL above to receive a security assessment.
          </p>
        </div>
      )}

      <div className="scanner-footer">
        <span><Shield size={13} /> SENTINEL URL INTELLIGENCE</span>
        <span>RULE-BASED ANALYSIS ENGINE</span>
      </div>
    </div>
  );
}

export default URLScanner;
