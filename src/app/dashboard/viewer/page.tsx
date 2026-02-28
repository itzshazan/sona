"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Send,
  Bot,
  User,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  FileText,
  Maximize2,
  Minimize2,
  Trash2,
} from "lucide-react";
import { useChatStore, type AgentType, type UserLevel } from "@/stores/chat-store";
import { usePapersStore } from "@/stores/papers-store";
import EmptyState from "@/components/ui/EmptyState";

const agentConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  auto: { label: "Auto Router", icon: Bot, color: "text-purple-light" },
  summarizer: { label: "Summarizer", icon: FileText, color: "text-blue-400" },
  "fact-checker": { label: "Fact-Checker", icon: ShieldCheck, color: "text-green-400" },
  critic: { label: "Critic", icon: AlertTriangle, color: "text-amber-400" },
  "gap-finder": { label: "Gap Finder", icon: Lightbulb, color: "text-pink-400" },
  comparison: { label: "Comparison", icon: FileText, color: "text-cyan-400" },
  literature: { label: "Literature", icon: FileText, color: "text-emerald-400" },
};

export default function ViewerPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [input, setInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const totalPages = 12;

  const papers = usePapersStore((s) => s.papers);
  const selectedPaperId = usePapersStore((s) => s.selectedPaperId);
  const activePaper = papers.find((p) => p.id === selectedPaperId) || papers[0] || null;

  const {
    messages,
    selectedAgent,
    userLevel,
    isTyping,
    setSelectedAgent,
    setUserLevel,
    sendMessage,
    clearMessages,
    setActivePaper,
  } = useChatStore();

  // Set active paper for chat context
  useEffect(() => {
    if (activePaper) {
      setActivePaper(activePaper.id);
    }
  }, [activePaper, setActivePaper]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const msg = input;
    setInput("");
    await sendMessage(msg);
  };

  return (
    <div className="h-screen flex">
      {/* Left Panel - PDF Viewer (60%) */}
      <div className="w-[60%] border-r border-border-theme flex flex-col bg-navy">
        {/* PDF Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border-theme bg-surface">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className="p-1.5 rounded-lg text-t-secondary hover:text-t-primary hover:bg-purple-primary/10 transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs text-t-secondary min-w-[80px] text-center">
              Page {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              className="p-1.5 rounded-lg text-t-secondary hover:text-t-primary hover:bg-purple-primary/10 transition-all"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setZoom(Math.max(50, zoom - 10))}
              className="p-1.5 rounded-lg text-t-secondary hover:text-t-primary hover:bg-purple-primary/10 transition-all"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="text-xs text-t-secondary min-w-[40px] text-center">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(Math.min(200, zoom + 10))}
              className="p-1.5 rounded-lg text-t-secondary hover:text-t-primary hover:bg-purple-primary/10 transition-all"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* PDF Content Area */}
        <div className="flex-1 overflow-auto p-8 flex items-start justify-center">
          <div
            className="bg-white rounded-lg shadow-2xl"
            style={{
              width: `${(595 * zoom) / 100}px`,
              minHeight: `${(842 * zoom) / 100}px`,
              transform: `scale(1)`,
            }}
          >
            <div className="p-8 text-black" style={{ fontSize: `${(14 * zoom) / 100}px` }}>
              <h1
                className="text-center font-bold mb-4"
                style={{ fontSize: `${(24 * zoom) / 100}px` }}
              >
                {activePaper?.title || "No Paper Selected"}
              </h1>
              {activePaper?.doi && (
                <p
                  className="text-center text-gray-500 mb-2"
                  style={{ fontSize: `${(10 * zoom) / 100}px` }}
                >
                  DOI: {activePaper.doi}
                </p>
              )}
              <p
                className="text-center text-gray-600 mb-6"
                style={{ fontSize: `${(11 * zoom) / 100}px` }}
              >
                {activePaper?.filename || "Upload a paper to view it here"}
              </p>

              <h2 className="font-bold mt-4 mb-2">Abstract</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {activePaper?.abstract || "No abstract available."}
              </p>

              {activePaper?.sections.map((section, i) => (
                <div key={i}>
                  <h2 className="font-bold mt-4 mb-2">{section}</h2>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Content for {section}. Upload the full PDF and configure your Gemini API keys to enable AI-powered analysis of this section.
                  </p>
                </div>
              ))}

              {!activePaper && (
                <p className="text-gray-500 text-center mt-8">
                  Select a paper from My Papers to view it here.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Chat (40%) */}
      <div className="w-[40%] flex flex-col bg-background">
        {/* Chat Header */}
        <div className="px-4 py-3 border-b border-border-theme">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-t-primary flex items-center gap-2">
              <Bot className="h-4 w-4 text-purple-light" />
              Multi-Agent Chat
            </h3>
            {messages.length > 0 && (
              <button
                onClick={clearMessages}
                className="p-1.5 rounded-lg text-t-muted hover:text-red-400 hover:bg-red-500/10 transition-all"
                title="Clear chat"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {/* Agent selector */}
          <div className="flex items-center gap-1.5 mb-2">
            {(Object.keys(agentConfig) as AgentType[]).map((agent) => {
              const cfg = agentConfig[agent];
              return (
                <button
                  key={agent}
                  onClick={() => setSelectedAgent(agent)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    selectedAgent === agent
                      ? "bg-purple-primary/20 border border-purple-primary/30 text-purple-light"
                      : "text-t-muted hover:text-t-secondary border border-transparent"
                  }`}
                >
                  <cfg.icon className="h-3 w-3" />
                  {cfg.label}
                </button>
              );
            })}
          </div>
          {/* Context selector */}
          <div className="flex items-center gap-1.5">
            {(["undergraduate", "phd", "industry"] as UserLevel[]).map((ctx) => (
              <button
                key={ctx}
                onClick={() => setUserLevel(ctx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                  userLevel === ctx
                    ? "bg-purple-primary/15 text-purple-light"
                    : "text-t-muted hover:text-t-secondary"
                }`}
              >
                {ctx.charAt(0).toUpperCase() + ctx.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <EmptyState
              icon={Bot}
              title="Start a conversation"
              description='Ask anything about this paper. Try "Summarize the key findings" or "What are the limitations?"'
              actionLabel="Summarize this paper"
              onAction={() => sendMessage("Please summarize this paper in detail")}
              className="h-full"
            />
          )}

          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  msg.role === "user"
                    ? "bg-purple-primary/20 border border-purple-primary/30"
                    : "bg-surface border border-border-theme"
                }`}
              >
                {/* Agent badge */}
                {msg.agent && agentConfig[msg.agent] && (
                  <div className="flex items-center gap-1.5 mb-2">
                    {(() => {
                      const cfg = agentConfig[msg.agent!];
                      return cfg ? (
                        <>
                          <cfg.icon className={`h-3 w-3 ${cfg.color}`} />
                          <span className={`text-[10px] font-medium ${cfg.color}`}>
                            {msg.agentName || cfg.label}
                          </span>
                        </>
                      ) : null;
                    })()}
                    {msg.meta && (
                      <span className="text-[9px] text-t-muted ml-auto">
                        {msg.meta.tokens_used} tokens · {msg.meta.latency_ms}ms
                      </span>
                    )}
                  </div>
                )}

                {/* Message content */}
                <div className="text-sm text-gray-200 whitespace-pre-line leading-relaxed">
                  {msg.isLoading ? (
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  ) : (
                    msg.content
                  )}
                </div>

                {/* Validation badge */}
                {msg.routerInfo && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full badge-verified">
                      Routed
                    </span>
                    <span className="text-xs text-t-muted">
                      {msg.routerInfo.confidence}% confidence — {msg.routerInfo.reason}
                    </span>
                  </div>
                )}


              </div>
            </motion.div>
          ))}

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-t-muted"
            >
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-purple-light animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-xs">Agent is thinking...</span>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-border-theme">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              placeholder="Ask about this paper..."
              className="flex-1 py-2.5 px-4 rounded-xl bg-surface border border-border-theme text-t-primary placeholder-t-muted text-sm focus:outline-none focus:border-purple-primary/40 transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-purple-primary hover:bg-purple-primary/90 text-white transition-all disabled:opacity-30"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
