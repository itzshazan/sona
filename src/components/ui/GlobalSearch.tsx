"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  LayoutDashboard,
  Upload,
  FileText,
  GitBranch,
  ShieldCheck,
  Lightbulb,
  BarChart3,
  Settings,
  BookOpen,
  ArrowRight,
  Zap,
  MessageSquare,
  Hash,
  Clock,
  X,
} from "lucide-react";
import { clsx } from "clsx";
import { usePapersStore } from "@/stores/papers-store";
import { useChatStore } from "@/stores/chat-store";
import { useWorkflowStore } from "@/stores/workflow-store";

type SearchCategory = "navigation" | "paper" | "chat" | "workflow";

interface SearchResult {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  category: SearchCategory;
  action: () => void;
  meta?: string;
}

const categoryLabels: Record<SearchCategory, string> = {
  navigation: "Pages",
  paper: "Papers",
  chat: "Chat History",
  workflow: "Workflow",
};

const categoryOrder: SearchCategory[] = ["navigation", "paper", "chat", "workflow"];

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<SearchCategory | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const papers = usePapersStore((s) => s.papers);
  const messages = useChatStore((s) => s.messages);
  const workflowNodes = useWorkflowStore((s) => s.nodes);

  const navigate = useCallback(
    (path: string) => {
      router.push(path);
      setOpen(false);
    },
    [router]
  );

  // Navigation commands
  const navResults: SearchResult[] = useMemo(
    () => [
      {
        id: "nav-dashboard",
        label: "Dashboard",
        description: "Overview & stats",
        icon: LayoutDashboard,
        action: () => navigate("/dashboard"),
        category: "navigation",
      },
      {
        id: "nav-upload",
        label: "Upload Paper",
        description: "Upload a new research paper",
        icon: Upload,
        action: () => navigate("/dashboard/upload"),
        category: "navigation",
      },
      {
        id: "nav-papers",
        label: "My Papers",
        description: "View all uploaded papers",
        icon: FileText,
        action: () => navigate("/dashboard/papers"),
        category: "navigation",
      },
      {
        id: "nav-viewer",
        label: "Paper Viewer",
        description: "Read and chat with papers",
        icon: BookOpen,
        action: () => navigate("/dashboard/viewer"),
        category: "navigation",
      },
      {
        id: "nav-workflow",
        label: "Workflow DAG",
        description: "View processing pipeline",
        icon: GitBranch,
        action: () => navigate("/dashboard/workflow"),
        category: "navigation",
      },
      {
        id: "nav-citations",
        label: "Citation Validation",
        description: "Verify claims against sources",
        icon: ShieldCheck,
        action: () => navigate("/dashboard/citations"),
        category: "navigation",
      },
      {
        id: "nav-gaps",
        label: "Gap Finder",
        description: "Discover research opportunities",
        icon: Lightbulb,
        action: () => navigate("/dashboard/gaps"),
        category: "navigation",
      },
      {
        id: "nav-compare",
        label: "Method Comparison",
        description: "Compare papers side by side",
        icon: BarChart3,
        action: () => navigate("/dashboard/compare"),
        category: "navigation",
      },
      {
        id: "nav-settings",
        label: "Settings",
        description: "API keys, profile & notifications",
        icon: Settings,
        action: () => navigate("/dashboard/settings"),
        category: "navigation",
      },
    ],
    [navigate]
  );

  // Paper search results
  const paperResults: SearchResult[] = useMemo(
    () =>
      papers.map((p) => ({
        id: `paper-${p.id}`,
        label: p.title,
        description: p.abstract.slice(0, 80) + "...",
        icon: FileText,
        category: "paper" as SearchCategory,
        action: () => navigate("/dashboard/papers"),
        meta: `${p.wordCount.toLocaleString()} words · ${p.totalChunks} chunks · ${Math.round(p.confidence * 100)}%`,
      })),
    [papers, navigate]
  );

  // Chat message search results
  const chatResults: SearchResult[] = useMemo(
    () =>
      messages
        .filter((m) => m.role === "assistant" && m.content && !m.isLoading)
        .slice(-20)
        .map((m) => ({
          id: `chat-${m.id}`,
          label: m.agentName || m.agent || "Assistant",
          description: m.content.slice(0, 100) + (m.content.length > 100 ? "..." : ""),
          icon: MessageSquare,
          category: "chat" as SearchCategory,
          action: () => navigate("/dashboard/viewer"),
          meta: new Date(m.timestamp).toLocaleTimeString(),
        })),
    [messages, navigate]
  );

  // Workflow node results
  const workflowResults: SearchResult[] = useMemo(
    () =>
      workflowNodes.map((n) => ({
        id: `wf-${n.id}`,
        label: n.label,
        description: n.detail || `Status: ${n.status}`,
        icon: GitBranch,
        category: "workflow" as SearchCategory,
        action: () => navigate("/dashboard/workflow"),
        meta: n.status,
      })),
    [workflowNodes, navigate]
  );

  const allResults = useMemo(
    () => [...navResults, ...paperResults, ...chatResults, ...workflowResults],
    [navResults, paperResults, chatResults, workflowResults]
  );

  const filtered = useMemo(() => {
    let results = allResults;

    // Filter by active category tab
    if (activeCategory) {
      results = results.filter((r) => r.category === activeCategory);
    }

    // Filter by query
    if (query.trim()) {
      const q = query.toLowerCase();
      results = results.filter(
        (r) =>
          r.label.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.meta?.toLowerCase().includes(q)
      );
    }

    return results;
  }, [allResults, query, activeCategory]);

  // Group filtered results by category
  const groupedResults = useMemo(() => {
    const groups: { category: SearchCategory; items: SearchResult[] }[] = [];
    for (const cat of categoryOrder) {
      const items = filtered.filter((r) => r.category === cat);
      if (items.length > 0) {
        groups.push({ category: cat, items });
      }
    }
    return groups;
  }, [filtered]);

  // Flat list for keyboard nav
  const flatResults = useMemo(() => groupedResults.flatMap((g) => g.items), [groupedResults]);

  // Reset selection when query/category changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  // Keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setActiveCategory(null);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const items = listRef.current.querySelectorAll("[data-search-item]");
      const selected = items[selectedIndex] as HTMLElement;
      selected?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, flatResults.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (flatResults[selectedIndex]) {
        flatResults[selectedIndex].action();
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      // Cycle through category tabs
      const cats: (SearchCategory | null)[] = [null, ...categoryOrder];
      const currentIdx = cats.indexOf(activeCategory);
      setActiveCategory(cats[(currentIdx + 1) % cats.length]);
    }
  };

  const statusColor = (status?: string) => {
    switch (status) {
      case "completed":
      case "ready":
        return "text-green-400";
      case "running":
      case "processing":
        return "text-amber-400";
      case "error":
        return "text-red-400";
      default:
        return "text-gray-500";
    }
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            onClick={() => setOpen(false)}
          />

          {/* Search Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed top-[12%] left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 mx-4"
          >
            <div className="rounded-2xl border border-purple-primary/20 bg-[#0a0a1a]/95 backdrop-blur-xl shadow-2xl shadow-purple-primary/10 overflow-hidden">
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-purple-primary/10">
                <Search className="h-5 w-5 text-purple-light shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search papers, pages, chat history, workflow..."
                  className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 outline-none"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    className="p-1 rounded-md text-gray-500 hover:text-white hover:bg-white/5"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-gray-500">
                  ESC
                </kbd>
              </div>

              {/* Category tabs */}
              <div className="flex items-center gap-1 px-4 py-2 border-b border-purple-primary/5 overflow-x-auto">
                <button
                  onClick={() => setActiveCategory(null)}
                  className={clsx(
                    "px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                    activeCategory === null
                      ? "bg-purple-primary/20 text-purple-light border border-purple-primary/30"
                      : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                  )}
                >
                  All
                </button>
                {categoryOrder.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={clsx(
                      "px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap",
                      activeCategory === cat
                        ? "bg-purple-primary/20 text-purple-light border border-purple-primary/30"
                        : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                    )}
                  >
                    {categoryLabels[cat]}
                  </button>
                ))}
                <span className="ml-auto text-[10px] text-gray-600">
                  {flatResults.length} result{flatResults.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-[400px] overflow-y-auto p-2">
                {flatResults.length === 0 ? (
                  <div className="py-12 text-center">
                    <Search className="h-8 w-8 text-gray-700 mx-auto mb-3" />
                    <div className="text-sm text-gray-500">
                      {query
                        ? `No results for "${query}"`
                        : "Start typing to search..."}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      Try searching for paper titles, agents, or page names
                    </div>
                  </div>
                ) : (
                  groupedResults.map((group) => (
                    <div key={group.category} className="mb-2">
                      <div className="flex items-center gap-2 px-3 py-1.5">
                        <Hash className="h-3 w-3 text-gray-600" />
                        <span className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider">
                          {categoryLabels[group.category]}
                        </span>
                        <span className="text-[10px] text-gray-700">
                          ({group.items.length})
                        </span>
                      </div>
                      {group.items.map((item) => {
                        flatIndex++;
                        const idx = flatIndex;
                        return (
                          <button
                            key={item.id}
                            data-search-item
                            onClick={() => item.action()}
                            onMouseEnter={() => setSelectedIndex(idx)}
                            className={clsx(
                              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors",
                              idx === selectedIndex
                                ? "bg-purple-primary/15 text-white"
                                : "text-gray-400 hover:bg-white/5"
                            )}
                          >
                            <div
                              className={clsx(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                                idx === selectedIndex
                                  ? "bg-purple-primary/20 border border-purple-primary/30"
                                  : "bg-white/5 border border-white/10"
                              )}
                            >
                              <item.icon
                                className={clsx(
                                  "h-4 w-4",
                                  idx === selectedIndex
                                    ? "text-purple-light"
                                    : "text-gray-500"
                                )}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium truncate">
                                {item.label}
                              </div>
                              {item.description && (
                                <div className="text-xs text-gray-500 truncate">
                                  {item.description}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {item.meta && (
                                <span
                                  className={clsx(
                                    "text-[10px]",
                                    statusColor(item.meta)
                                  )}
                                >
                                  {item.meta}
                                </span>
                              )}
                              {idx === selectedIndex && (
                                <ArrowRight className="h-4 w-4 text-purple-light" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-4 py-2 border-t border-purple-primary/10 text-[10px] text-gray-600">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">↑↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">↵</kbd>
                    Open
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1 py-0.5 rounded bg-white/5 border border-white/10">Tab</kbd>
                    Filter
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="h-3 w-3 text-purple-light" />
                  <span>Synora</span>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
