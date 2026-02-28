"use client";

import { useState, useEffect, useRef, useCallback } from "react";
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
  Command,
  ArrowRight,
  Zap,
} from "lucide-react";
import { clsx } from "clsx";

type CommandItem = {
  id: string;
  label: string;
  description?: string;
  icon: React.ElementType;
  action: () => void;
  keywords?: string[];
  category: "navigation" | "action" | "paper";
};

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const navigate = useCallback(
    (path: string) => {
      router.push(path);
      setOpen(false);
    },
    [router]
  );

  const commands: CommandItem[] = [
    {
      id: "nav-dashboard",
      label: "Dashboard",
      description: "Go to dashboard home",
      icon: LayoutDashboard,
      action: () => navigate("/dashboard"),
      keywords: ["home", "overview", "stats"],
      category: "navigation",
    },
    {
      id: "nav-upload",
      label: "Upload Paper",
      description: "Upload a new research paper",
      icon: Upload,
      action: () => navigate("/dashboard/upload"),
      keywords: ["add", "pdf", "import", "new"],
      category: "navigation",
    },
    {
      id: "nav-papers",
      label: "My Papers",
      description: "View all uploaded papers",
      icon: FileText,
      action: () => navigate("/dashboard/papers"),
      keywords: ["list", "library", "collection"],
      category: "navigation",
    },
    {
      id: "nav-viewer",
      label: "Paper Viewer",
      description: "Read and chat with papers",
      icon: BookOpen,
      action: () => navigate("/dashboard/viewer"),
      keywords: ["read", "chat", "ai", "agent"],
      category: "navigation",
    },
    {
      id: "nav-workflow",
      label: "Workflow DAG",
      description: "View processing pipeline",
      icon: GitBranch,
      action: () => navigate("/dashboard/workflow"),
      keywords: ["dag", "pipeline", "graph", "nodes"],
      category: "navigation",
    },
    {
      id: "nav-citations",
      label: "Citation Validation",
      description: "Verify claims against sources",
      icon: ShieldCheck,
      action: () => navigate("/dashboard/citations"),
      keywords: ["validate", "verify", "fact", "check", "claim"],
      category: "navigation",
    },
    {
      id: "nav-gaps",
      label: "Gap Finder",
      description: "Discover research opportunities",
      icon: Lightbulb,
      action: () => navigate("/dashboard/gaps"),
      keywords: ["research", "opportunity", "limitation", "gap"],
      category: "navigation",
    },
    {
      id: "nav-compare",
      label: "Method Comparison",
      description: "Compare papers side by side",
      icon: BarChart3,
      action: () => navigate("/dashboard/compare"),
      keywords: ["compare", "diff", "table", "method"],
      category: "navigation",
    },
    {
      id: "nav-settings",
      label: "Settings",
      description: "API keys, profile & notifications",
      icon: Settings,
      action: () => navigate("/dashboard/settings"),
      keywords: ["config", "api", "key", "profile", "preferences"],
      category: "navigation",
    },
  ];

  const filtered = query.trim()
    ? commands.filter((cmd) => {
        const q = query.toLowerCase();
        return (
          cmd.label.toLowerCase().includes(q) ||
          cmd.description?.toLowerCase().includes(q) ||
          cmd.keywords?.some((kw) => kw.includes(q))
        );
      })
    : commands;

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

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
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selected = listRef.current.children[selectedIndex] as HTMLElement;
      selected?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        filtered[selectedIndex].action();
      }
    }
  };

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

          {/* Palette */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50"
          >
            <div className="rounded-2xl border border-purple-primary/20 bg-[#0a0a1a]/95 backdrop-blur-xl shadow-2xl shadow-purple-primary/5 overflow-hidden">
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-purple-primary/10">
                <Search className="h-5 w-5 text-purple-light shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command or search..."
                  className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 outline-none"
                />
                <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-gray-500">
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div ref={listRef} className="max-h-[320px] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <div className="py-8 text-center text-sm text-gray-500">
                    No commands found for &ldquo;{query}&rdquo;
                  </div>
                ) : (
                  filtered.map((cmd, i) => (
                    <button
                      key={cmd.id}
                      onClick={() => cmd.action()}
                      onMouseEnter={() => setSelectedIndex(i)}
                      className={clsx(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors",
                        i === selectedIndex
                          ? "bg-purple-primary/15 text-white"
                          : "text-gray-400 hover:bg-white/5"
                      )}
                    >
                      <div
                        className={clsx(
                          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                          i === selectedIndex
                            ? "bg-purple-primary/20 border border-purple-primary/30"
                            : "bg-white/5 border border-white/10"
                        )}
                      >
                        <cmd.icon
                          className={clsx(
                            "h-4 w-4",
                            i === selectedIndex ? "text-purple-light" : "text-gray-500"
                          )}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{cmd.label}</div>
                        {cmd.description && (
                          <div className="text-xs text-gray-500 truncate">
                            {cmd.description}
                          </div>
                        )}
                      </div>
                      {i === selectedIndex && (
                        <ArrowRight className="h-4 w-4 text-purple-light shrink-0" />
                      )}
                    </button>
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
                    Select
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
