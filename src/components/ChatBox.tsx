import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, MessageSquare } from "lucide-react";
import { useStore } from "@/store/useStore";
import { answerQuestion } from "@/services/analyzer";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "Explain the authentication flow",
  "What does the src/components folder do?",
  "Which database is used?",
  "Explain the API architecture",
  "What's the tech stack?",
];

function renderContent(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <div key={i} className="leading-relaxed">
        {parts.map((p, j) => {
          if (p.startsWith("**") && p.endsWith("**")) {
            return <strong key={j} className="font-semibold text-ink-900">{p.slice(2, -2)}</strong>;
          }
          if (p.startsWith("`") && p.endsWith("`")) {
            return <code key={j} className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700">{p.slice(1, -1)}</code>;
          }
          return <span key={j}>{p}</span>;
        })}
      </div>
    );
  });
}

export function ChatBox() {
  const chat = useStore((s) => s.chat);
  const addMessage = useStore((s) => s.addMessage);
  const clearChat = useStore((s) => s.clearChat);
  const analysis = useStore((s) => s.analysis);

  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat, typing]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };
    addMessage(userMsg);
    setTyping(true);

    // Simulate AI thinking time
    const delay = 700 + Math.random() * 900;
    await new Promise((r) => setTimeout(r, delay));

    const answer = answerQuestion(trimmed, analysis);
    const botMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: answer,
      timestamp: Date.now(),
    };
    addMessage(botMsg);
    setTyping(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-900">AI Assistant</h2>
            <p className="text-[11px] text-ink-500">
              {analysis ? `Context: ${analysis.repo.fullName}` : "No repository loaded"}
            </p>
          </div>
        </div>
        {chat.length > 0 && (
          <button
            onClick={() => clearChat()}
            className="text-xs font-medium text-ink-500 transition-colors hover:text-rose-600"
          >
            Clear chat
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        {chat.length === 0 && !typing && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
              <MessageSquare className="h-7 w-7 text-brand-500" strokeWidth={2} />
            </div>
            <h3 className="text-base font-semibold text-ink-900">Ask anything about this repo</h3>
            <p className="mt-1 max-w-sm text-sm text-ink-500">
              {analysis
                ? "I have the full repository context loaded. Try one of these questions:"
                : "Analyze a repository first to enable AI chat about its codebase."}
            </p>
            {analysis && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <AnimatePresence initial={false}>
          {chat.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-brand-500 text-white rounded-br-md"
                    : "bg-gray-100 text-ink-900 rounded-bl-md"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-brand-600">
                    <Sparkles className="h-3 w-3" />
                    RepoMind AI
                  </div>
                )}
                <div className="text-[14px]">{renderContent(m.content)}</div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {typing && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-gray-100 px-4 py-3.5">
              <span className="typing-dot h-2 w-2 rounded-full bg-ink-500" />
              <span className="typing-dot h-2 w-2 rounded-full bg-ink-500" />
              <span className="typing-dot h-2 w-2 rounded-full bg-ink-500" />
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-gray-100 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={analysis ? "Ask about the codebase…" : "Analyze a repo first…"}
            disabled={!analysis}
            className="flex-1 bg-transparent py-1.5 text-sm text-ink-900 placeholder:text-ink-500 focus:outline-none disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing || !analysis}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-soft transition-all hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
