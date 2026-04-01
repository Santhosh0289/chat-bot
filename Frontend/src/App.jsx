import { useState, useEffect, useRef } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";

const API = "http://localhost:8000/api/chat";

export default function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function loadConversations() {
    const { data } = await axios.get(`${API}/conversations`);
    setConversations(data);
  }

  async function loadConversation(id) {
    const { data } = await axios.get(`${API}/conversations/${id}`);
    setActiveConvId(id);
    setMessages(data.messages);
  }

  async function newChat() {
    setActiveConvId(null);
    setMessages([]);
  }

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const text = input;
    setInput("");
    setLoading(true);

    // Optimistically add user message
    setMessages(prev => [...prev, { role: "user", content: text }]);

    // Add placeholder for assistant
    setMessages(prev => [...prev, { role: "assistant", content: "" }]);

    try {
      const response = await fetch(`${API}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation_id: activeConvId, message: text }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let convId = activeConvId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") break;

          try {
            const json = JSON.parse(payload);
            if (json.conversation_id) {
              convId = json.conversation_id;
              setActiveConvId(convId);
            }
            if (json.token) {
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                  ...updated[updated.length - 1],
                  content: updated[updated.length - 1].content + json.token,
                };
                return updated;
              });
            }
          } catch {}
        }
      }
      loadConversations();
    } finally {
      setLoading(false);
    }
  }

  async function deleteConversation(id, e) {
    e.stopPropagation();
    await axios.delete(`${API}/conversations/${id}`);
    if (activeConvId === id) newChat();
    loadConversations();
  }

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "system-ui, sans-serif", background: "#0f0f0f", color: "#e5e5e5" }}>
      {/* Sidebar */}
      <div style={{ width: 260, background: "#1a1a1a", borderRight: "1px solid #2a2a2a", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "16px", borderBottom: "1px solid #2a2a2a" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>🤖 Chatbot</h2>
        </div>
        <button onClick={newChat} style={{ margin: 12, padding: "8px 12px", background: "#2a2a2a", border: "1px solid #3a3a3a", borderRadius: 8, color: "#e5e5e5", cursor: "pointer", fontSize: 13 }}>
          + New Chat
        </button>
        <div style={{ overflowY: "auto", flex: 1 }}>
          {conversations.map(c => (
            <div key={c.id} onClick={() => loadConversation(c.id)}
              style={{ padding: "10px 12px", cursor: "pointer", background: activeConvId === c.id ? "#2a2a2a" : "transparent", display: "flex", justifyContent: "space-between", alignItems: "center", borderLeft: activeConvId === c.id ? "2px solid #7c7cff" : "2px solid transparent" }}>
              <span style={{ fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{c.title}</span>
              <button onClick={(e) => deleteConversation(c.id, e)} style={{ background: "none", border: "none", color: "#888", cursor: "pointer", fontSize: 15, padding: "0 4px" }}>×</button>
            </div>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 48px" }}>
          {messages.length === 0 && (
            <div style={{ textAlign: "center", marginTop: "20vh", color: "#666" }}>
              <div style={{ fontSize: 40 }}>🤖</div> <br />
              <p style={{ fontSize: 18, fontWeight: 500 }}>How can I help you today?</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} style={{ marginBottom: 24, display: "flex", gap: 12, alignItems: "flex-start", flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: msg.role === "user" ? "#7c7cff" : "#2a2a2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                {msg.role === "user" ? "U" : "🤖"}
              </div>
              <div style={{ maxWidth: "70%", background: msg.role === "user" ? "#7c7cff22" : "#1e1e1e", border: `1px solid ${msg.role === "user" ? "#7c7cff44" : "#2a2a2a"}`, borderRadius: 12, padding: "10px 14px", fontSize: 14, lineHeight: 1.6 }}>
                {msg.role === "assistant" ? <ReactMarkdown>{msg.content || "▌"}</ReactMarkdown> : msg.content}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "16px 48px", borderTop: "1px solid #2a2a2a", display: "flex", gap: 12 }}>
          <textarea value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Type a message..."
            rows={1} style={{ flex: 1, padding: "10px 14px", background: "#1e1e1e", border: "1px solid #3a3a3a", borderRadius: 10, color: "#e5e5e5", fontSize: 14, resize: "none", outline: "none" }} />
          <button onClick={sendMessage} disabled={loading || !input.trim()}
            style={{ padding: "10px 20px", background: loading ? "#444" : "#7c7cff", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, cursor: loading ? "not-allowed" : "pointer", fontWeight: 500 }}>
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}