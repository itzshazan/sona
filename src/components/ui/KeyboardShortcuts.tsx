"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Keyboard } from "lucide-react";

interface Shortcut {
  keys: string[];
  description: string;
}

const shortcuts: { category: string; items: Shortcut[] }[] = [
  {
    category: "Navigation",
    items: [
      { keys: ["Ctrl", "K"], description: "Open command palette" },
      { keys: ["Ctrl", "B"], description: "Toggle sidebar" },
      { keys: ["Ctrl", "/"], description: "Toggle shortcuts help" },
      { keys: ["Esc"], description: "Close modal / panel" },
    ],
  },
  {
    category: "Chat & Viewer",
    items: [
      { keys: ["Enter"], description: "Send message" },
      { keys: ["Shift", "Enter"], description: "New line in message" },
      { keys: ["←", "→"], description: "Navigate PDF pages" },
      { keys: ["+", "-"], description: "Zoom in / out" },
    ],
  },
  {
    category: "Papers",
    items: [
      { keys: ["Ctrl", "U"], description: "Upload new paper" },
      { keys: ["Ctrl", "F"], description: "Search papers" },
      { keys: ["Del"], description: "Delete selected paper" },
    ],
  },
  {
    category: "Workflow",
    items: [
      { keys: ["Ctrl", "R"], description: "Re-run workflow" },
      { keys: ["Ctrl", "Shift", "R"], description: "Reset workflow" },
      { keys: ["Space"], description: "Fit to view" },
    ],
  },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey && e.key === "/") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg max-h-[80vh] rounded-2xl border border-purple-primary/15 bg-[#0a0a1a] shadow-2xl shadow-black/50 z-[101] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-purple-primary/10">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <Keyboard className="h-4 w-4 text-purple-light" />
                Keyboard Shortcuts
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-purple-primary/10 transition-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Shortcuts grid */}
            <div className="overflow-y-auto max-h-[60vh] p-5 space-y-6">
              {shortcuts.map((group) => (
                <div key={group.category}>
                  <h3 className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-3">
                    {group.category}
                  </h3>
                  <div className="space-y-2">
                    {group.items.map((shortcut) => (
                      <div
                        key={shortcut.description}
                        className="flex items-center justify-between py-1.5"
                      >
                        <span className="text-xs text-gray-300">
                          {shortcut.description}
                        </span>
                        <div className="flex items-center gap-1">
                          {shortcut.keys.map((key, i) => (
                            <span key={i}>
                              <kbd className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 rounded-md bg-[#151530] border border-purple-primary/20 text-[11px] font-mono text-gray-300">
                                {key}
                              </kbd>
                              {i < shortcut.keys.length - 1 && (
                                <span className="text-gray-600 text-[10px] mx-0.5">+</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-purple-primary/10 bg-[#080818]">
              <p className="text-[10px] text-gray-600 text-center">
                Press <kbd className="px-1 py-0.5 rounded bg-[#151530] border border-purple-primary/20 text-[10px] font-mono text-gray-400">Ctrl</kbd>
                <span className="mx-0.5">+</span>
                <kbd className="px-1 py-0.5 rounded bg-[#151530] border border-purple-primary/20 text-[10px] font-mono text-gray-400">/</kbd>
                {" "}to toggle this panel
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
