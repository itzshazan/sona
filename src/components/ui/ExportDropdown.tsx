"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Copy,
  Share2,
  FileJson,
  FileText,
  ClipboardCheck,
  X,
  ChevronDown,
} from "lucide-react";
import { clsx } from "clsx";

type ExportFormat = "json" | "text" | "clipboard";

interface ExportDropdownProps {
  data: Record<string, unknown> | string;
  filename?: string;
  label?: string;
  onExport?: (format: ExportFormat) => void;
}

export default function ExportDropdown({
  data,
  filename = "synora-export",
  label = "Export",
  onExport,
}: ExportDropdownProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const getExportText = (): string => {
    if (typeof data === "string") return data;
    return JSON.stringify(data, null, 2);
  };

  const handleExport = (format: ExportFormat) => {
    try {
      if (format === "clipboard") {
        navigator.clipboard.writeText(getExportText());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else if (format === "json") {
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        downloadBlob(blob, `${filename}.json`);
      } else if (format === "text") {
        const text =
          typeof data === "string"
            ? data
            : formatAsText(data as Record<string, unknown>);
        const blob = new Blob([text], { type: "text/plain" });
        downloadBlob(blob, `${filename}.txt`);
      }

      onExport?.(format);
      setOpen(false);
    } catch {
      // Silently handle errors
    }
  };

  const downloadBlob = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatAsText = (obj: Record<string, unknown>, indent = 0): string => {
    const pad = "  ".repeat(indent);
    const lines: string[] = [];
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value)) {
        lines.push(`${pad}${key}:`);
        value.forEach((item, i) => {
          if (typeof item === "object" && item !== null) {
            lines.push(`${pad}  [${i + 1}]`);
            lines.push(formatAsText(item as Record<string, unknown>, indent + 2));
          } else {
            lines.push(`${pad}  - ${item}`);
          }
        });
      } else if (typeof value === "object" && value !== null) {
        lines.push(`${pad}${key}:`);
        lines.push(formatAsText(value as Record<string, unknown>, indent + 1));
      } else {
        lines.push(`${pad}${key}: ${value}`);
      }
    }
    return lines.join("\n");
  };

  const options = [
    {
      format: "json" as ExportFormat,
      label: "Export as JSON",
      icon: FileJson,
      description: "Machine-readable format",
    },
    {
      format: "text" as ExportFormat,
      label: "Export as Text",
      icon: FileText,
      description: "Human-readable plain text",
    },
    {
      format: "clipboard" as ExportFormat,
      label: copied ? "Copied!" : "Copy to Clipboard",
      icon: copied ? ClipboardCheck : Copy,
      description: "Copy data to clipboard",
    },
  ];

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium bg-purple-primary/10 border border-purple-primary/20 text-purple-light hover:bg-purple-primary/20 transition-all"
      >
        <Share2 className="h-4 w-4" />
        {label}
        <ChevronDown
          className={clsx("h-3 w-3 transition-transform", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-56 z-50 rounded-xl border border-purple-primary/20 bg-[#0a0a1a]/95 backdrop-blur-xl shadow-xl shadow-purple-primary/5 overflow-hidden"
          >
            <div className="p-1.5">
              {options.map((opt) => (
                <button
                  key={opt.format}
                  onClick={() => handleExport(opt.format)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-purple-primary/10 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-purple-primary/15 group-hover:border-purple-primary/30 transition-colors">
                    <opt.icon className="h-4 w-4 text-gray-400 group-hover:text-purple-light transition-colors" />
                  </div>
                  <div>
                    <div className="text-sm text-gray-200">{opt.label}</div>
                    <div className="text-[10px] text-gray-600">{opt.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
