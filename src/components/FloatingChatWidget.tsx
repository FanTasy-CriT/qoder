import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";

function getLocalStorageKey(userId: string | null | undefined) {
  return userId ? `chatgpt_widget_messages_${userId}` : "chatgpt_widget_messages_anonymous";
}
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;


export const FloatingChatWidget = () => {
  const { user } = useAuth();
  const userId = user?.email || null;
  const LOCAL_STORAGE_KEY = getLocalStorageKey(userId);

  function saveMessages(messages: any[]) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
  }
  function loadMessages() {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>(loadMessages());
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveMessages(messages);
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, LOCAL_STORAGE_KEY]);

  useEffect(() => {
    setMessages(loadMessages());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [LOCAL_STORAGE_KEY]);

  async function sendMessage() {
    if (!input.trim() || !OPENAI_API_KEY) return;
    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [...messages, userMsg].map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      const aiMsg = data.choices?.[0]?.message;
      if (aiMsg) setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: "assistant", content: "Error: Could not get response." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999 }}>
      {open ? (
        <div style={{ width: 340, height: 420, background: "#fff", borderRadius: 12, boxShadow: "0 2px 16px #0002", display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ background: "#1a202c", color: "#fff", padding: 12, fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>General Assistant</span>
            <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
          </div>
          <div style={{ flex: 1, padding: 12, overflowY: "auto", background: "#f9f9f9" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ marginBottom: 10, textAlign: msg.role === "user" ? "right" : "left" }}>
                <div style={{ display: "inline-block", background: msg.role === "user" ? "#3182ce" : "#e2e8f0", color: msg.role === "user" ? "#fff" : "#222", borderRadius: 8, padding: "6px 12px", maxWidth: 240, wordBreak: "break-word" }}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form style={{ display: "flex", borderTop: "1px solid #eee", padding: 8, background: "#fff" }} onSubmit={e => { e.preventDefault(); sendMessage(); }}>
            <input
              style={{ flex: 1, border: "none", outline: "none", padding: 8, borderRadius: 6, background: "#f1f1f1" }}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={loading ? "Waiting for response..." : "Type your message..."}
              disabled={loading}
            />
            <button type="submit" style={{ marginLeft: 8, background: "#3182ce", color: "#fff", border: "none", borderRadius: 6, padding: "0 16px", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }} disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          style={{ width: 56, height: 56, borderRadius: "50%", background: "#3182ce", color: "#fff", border: "none", boxShadow: "0 2px 8px #0003", fontSize: 28, cursor: "pointer" }}
        >
          💬
        </button>
      )}
    </div>
  );
};
