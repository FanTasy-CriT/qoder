import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/utils/cn";
import { Trash2 } from "lucide-react";

function getLocalStorageKey(userId: string | null | undefined) {
  return userId
    ? `chatgpt_widget_messages_${userId}`
    : "chatgpt_widget_messages_anonymous";
}
const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;

// Typing animation component
const TypingIndicator = () => {
  return (
    <div className="mb-2 text-left pl-3">
      <div className="flex gap-1 items-center">
        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot [animation-delay:0s]" />
        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot [animation-delay:0.2s]" />
        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot [animation-delay:0.4s]" />
      </div>
    </div>
  );
};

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

  function clearMessages() {
    setMessages([]);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  }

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
          messages: [...messages, userMsg].map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });
      const data = await res.json();
      const aiMsg = data.choices?.[0]?.message;
      if (aiMsg) setMessages((prev) => [...prev, aiMsg]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error: Could not get response." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <style>
        {`
          @keyframes typing-dot {
            0%, 80%, 100% {
              transform: scale(0);
              opacity: 0.5;
            }
            40% {
              transform: scale(1);
              opacity: 1;
            }
          }
          
          @keyframes popup-in {
            0% {
              opacity: 0;
              transform: scale(0.8) translateY(10px);
            }
            100% {
              opacity: 1;
              transform: scale(1) translateY(0px);
            }
          }
          
          .animate-typing-dot {
            animation: typing-dot 1.4s ease-in-out infinite both;
          }
          
          .animate-popup-in {
            animation: popup-in 0.2s ease-out forwards;
          }
        `}
      </style>
      {open ? (
        <Card
          className={cn(
            "w-[450px] h-[650px] gap-[1px] border-gray-200 shadow-lg flex flex-col overflow-hidden animate-popup-in",
            "rounded-2xl"
          )}
        >
          {/* Header */}
          <div className="bg-white px-4 flex justify-between items-center pb-4">
            <span className="font-semibold text-lg text-gray-900">
              General Assistant
            </span>
            <div className="flex gap-1">
              {messages.length > 0 && (
                <Button
                  onClick={clearMessages}
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  title="Clear chat history"
                >
                  <Trash2 size={16} />
                </Button>
              )}
              <Button
                onClick={() => setOpen(false)}
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100 text-2xl"
              >
                ×
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-3 overflow-y-auto bg-gray-50">
            {messages.length === 0 && !loading && (
              <div className="flex items-center justify-center h-full text-center">
                <div className="max-w-xs">
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Use the general assistant for general questions. This
                    assistant is not linked to any workspace and does not have
                    workspace information.
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "mb-2 flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "inline-block rounded-2xl px-3 py-2 max-w-[85%] text-sm",
                    msg.role === "user"
                      ? "bg-green-600 text-white"
                      : "bg-white text-gray-900 border border-gray-200 shadow-sm"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="border-t border-gray-200 p-3 bg-white flex gap-2 items-center"
          >
            <input
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary disabled:opacity-50 h-9"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                loading ? "Waiting for response..." : "Type your message..."
              }
              disabled={loading}
            />
            <Button
              type="submit"
              size="sm"
              disabled={loading || !input.trim()}
              className="px-4 h-9"
            >
              Send
            </Button>
          </form>
        </Card>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          size="icon"
          className="h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
        >
          <span className="text-2xl">💬</span>
        </Button>
      )}
    </div>
  );
};
