import { useState } from "react";
import {
  History,
  Trash2,
  Shield,
  AlertTriangle,
  Link,
  MessageSquare,
  Clock,
} from "lucide-react";

import {
  getScanHistory,
  clearScanHistory,
} from "./scanHistory.js";

function ScanHistory() {
 const [history, setHistory] = useState(() => getScanHistory());

  const handleClear = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear all scan history?"
    );

    if (confirmed) {
      clearScanHistory();
      setHistory([]);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="scanner-page">
      <section className="scanner-heading">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            SECURITY ACTIVITY LOG
          </div>

          <h1>
            Scan <span>History.</span>
          </h1>

          <p>
            Review previous URL and message security assessments.
          </p>
        </div>

        <div className="scanner-status">
          <span className="status-dot online" />
          LOCAL HISTORY
        </div>
      </section>

      <section className="scanner-panel">
        <div className="scanner-panel-heading">
          <div className="scanner-panel-icon">
            <History size={21} />
          </div>

          <div>
            <h3>Recorded scans</h3>
            <p>{history.length} scans stored on this device</p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            className="history-clear-button"
            onClick={handleClear}
          >
            <Trash2 size={16} />
            Clear history
          </button>
        )}
      </section>

      {history.length === 0 ? (
        <div className="scanner-empty">
          <div className="empty-icon">
            <History size={31} />
          </div>

          <h3>No scan history yet</h3>

          <p>
            Your successful URL and message scans will appear here.
          </p>
        </div>
      ) : (
        <section className="history-list">
          {history.map((scan) => {
            const riskClass = scan.risk
              ?.toLowerCase()
              .replace(" ", "-");

            return (
              <article className="history-card" key={scan.id}>
                <div className="history-card-top">
                  <div className="history-type">
                    {scan.type === "URL" ? (
                      <Link size={17} />
                    ) : (
                      <MessageSquare size={17} />
                    )}

                    <span>{scan.type} SCAN</span>
                  </div>

                  <span className={`history-risk ${riskClass}`}>
                    {scan.risk}
                  </span>
                </div>

                <h3>{scan.target}</h3>

                <div className="history-meta">
                  <span>
                    <Shield size={14} />
                    Score: {scan.score}/100
                  </span>

                  <span>
                    <AlertTriangle size={14} />
                    {scan.findings?.length || 0} findings
                  </span>

                  <span>
                    <Clock size={14} />
                    {formatDate(scan.timestamp)}
                  </span>
                </div>

                {scan.recommendation && (
                  <p className="history-recommendation">
                    {scan.recommendation}
                  </p>
                )}
              </article>
            );
          })}
        </section>
      )}

      <div className="scanner-footer">
        <span>
          <Shield size={13} /> SENTINEL SECURITY LOG
        </span>

        <span>LOCAL STORAGE</span>
      </div>
    </div>
  );
}

export default ScanHistory;
