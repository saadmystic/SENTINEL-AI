import ReactMarkdown from "react-markdown";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, ShieldCheck } from "lucide-react";
import { sendAssistantMessage } from "./api";

function Assistant() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm SENTINEL AI. Ask me anything about cybersecurity."
    }
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

useEffect(() => {
  messagesEndRef.current?.scrollIntoView({
    behavior: "smooth",
  });
}, [messages, loading]);

  const handleSend = async () => {
    const message = input.trim();

    if (!message || loading) return;

    setMessages((previous) => [
      ...previous,
       {
  role: "user",
  content: message,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })
}
    ]);

    setInput("");
    setError("");
    setLoading(true);

    try {
      const history = messages.map((msg) => ({
  role: msg.role,
  content: msg.content,
}));

const data = await sendAssistantMessage(message, history);

      if (!data.success) {
        throw new Error(data.error || "AI service unavailable.");
      }

      setMessages((previous) => [
        ...previous,
        {
  role: "assistant",
  content: data.reply,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  })
}
      ]);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.message ||
        "Unable to connect to SENTINEL AI."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assistant-container">
      <div className="assistant-header">
        <div>
          <span className="assistant-eyebrow">
            <ShieldCheck size={14} /> SENTINEL INTELLIGENCE MODULE
          </span>
          <h1>AI Assistant.</h1>
          <p>Your cybersecurity intelligence companion.</p>
        </div>

        <div className="assistant-status">
          <span className="status-dot"></span>
          AI ONLINE
        </div>
      </div>

      <div className="assistant-chat">
        <div className="assistant-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`assistant-message ${message.role}`}
            >
              <div className="assistant-avatar">
                {message.role === "assistant" ? (
                  <Bot size={19} />
                ) : (
                  <User size={19} />
                )}
              </div>

              <div className="assistant-bubble">
                <span className="assistant-sender">
                  {message.role === "assistant" ? "SENTINEL AI" : "YOU"}
                </span>
                {message.time && (
  <span className="assistant-time">{message.time}</span>
)}

                <div className="assistant-response">
  <ReactMarkdown>{message.content}</ReactMarkdown>
</div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="assistant-message assistant">
              <div className="assistant-avatar">
                <Bot size={19} />
              </div>

              <div className="assistant-bubble">
                <span className="assistant-sender">SENTINEL AI</span>
                <p className="assistant-thinking">
                  <Loader2 size={15} className="assistant-spinner" />
                  Analyzing your request...
                </p>
              </div>
            </div>
          )}
        </div>
         <div ref={messagesEndRef} />
        {error && (
          <div className="assistant-error">
            {error}
          </div>
        )}

        <div className="assistant-input-area">
          <input
            type="text"
            placeholder="Ask SENTINEL anything about cybersecurity..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            disabled={loading}
          />

          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
          >
            {loading ? <Loader2 size={18} /> : <Send size={18} />}
          </button>
        </div>

        <span className="assistant-disclaimer">
          AI-generated guidance. Always independently verify critical security information.
        </span>
      </div>
    </div>
  );
}

export default Assistant;
