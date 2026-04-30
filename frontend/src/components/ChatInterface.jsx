import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addUserMessage,
  addAssistantMessage,
  setChatLoading,
  setChatError,
} from "../store/chatSlice";
import { fetchInteractions, fetchHCPs } from "../store/interactionSlice";
import { chatWithAgent } from "../api/client";
import { Send, Loader, Bot, User, Wrench, Trash2 } from "lucide-react";

const SUGGESTIONS = [
  "Log a visit with Dr. Priya Sharma about Cardify today",
  "Get the profile of Dr. Ramesh Kumar",
  "Summarize interactions with Dr. Priya",
  "Schedule a follow-up with Dr. Priya for next Monday",
  "Edit the last interaction with Dr. Priya, change notes to: discussed pricing",
];

function ToolBadge({ name }) {
  const icons = {
    log_interaction: "📝",
    edit_interaction: "✏️",
    get_hcp_profile: "👤",
    summarize_interactions: "🧠",
    schedule_followup: "📅",
  };
  return (
    <span className="tool-badge">
      {icons[name] || <Wrench size={12} />} {name.replace(/_/g, " ")}
    </span>
  );
}

function ChatBubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`bubble-wrap ${isUser ? "bubble-wrap--user" : "bubble-wrap--bot"}`}>
      <div className="bubble-avatar">
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      <div className="bubble">
        <div className="bubble-content">{message.content}</div>
        {message.tool_calls && message.tool_calls.length > 0 && (
          <div className="bubble-tools">
            <span className="tools-label">Tools used:</span>
            {message.tool_calls.map((t, i) => (
              <ToolBadge key={i} name={t} />
            ))}
          </div>
        )}
        <div className="bubble-time">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </div>
      </div>
    </div>
  );
}

export default function ChatInterface() {
  const dispatch = useDispatch();
  const { messages, loading } = useSelector((s) => s.chat);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;

    setInput("");
    dispatch(addUserMessage(msg));
    dispatch(setChatLoading(true));

    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await chatWithAgent(msg, history);
      dispatch(
        addAssistantMessage({
          content: res.data.reply,
          tool_calls: res.data.tool_calls,
        })
      );
      // Refresh data if a tool was called
      if (res.data.tool_calls && res.data.tool_calls.length > 0) {
        dispatch(fetchInteractions());
        dispatch(fetchHCPs());
      }
    } catch (err) {
      dispatch(
        addAssistantMessage({
          content: "Sorry, I encountered an error. Please check that the backend is running and your Groq API key is set.",
          tool_calls: [],
        })
      );
      dispatch(setChatError(err.message));
    } finally {
      dispatch(setChatLoading(false));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="card chat-card">
      <div className="card-header">
        <div>
          <h2 className="card-title">AI Assistant</h2>
          <p className="card-subtitle">Powered by LangGraph + Groq llama-3.1-8b-versatile</p>
        </div>
        <div className="header-actions">
          <div className="status-dot">
            <span className="dot dot--green" />
            <span>Agent Ready</span>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="suggestions">
        {SUGGESTIONS.map((s, i) => (
          <button
            key={i}
            className="suggestion-chip"
            onClick={() => sendMessage(s)}
            id={`suggestion-${i}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="chat-messages" id="chat-messages-container">
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}

        {loading && (
          <div className="bubble-wrap bubble-wrap--bot">
            <div className="bubble-avatar">
              <Bot size={16} />
            </div>
            <div className="bubble bubble--typing">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <textarea
          id="chat-input"
          className="chat-input"
          placeholder="Ask me to log an interaction, get HCP info, schedule a follow-up..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          disabled={loading}
        />
        <button
          id="chat-send-btn"
          className="btn btn--primary btn--icon"
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
        >
          {loading ? <Loader size={18} className="spin" /> : <Send size={18} />}
        </button>
      </div>
    </div>
  );
}
