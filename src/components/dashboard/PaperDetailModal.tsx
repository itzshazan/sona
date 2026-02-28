"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileText,
  CheckCircle,
  AlertTriangle,
  Clock,
  Eye,
  GitBranch,
  ShieldCheck,
  Layers,
  BarChart3,
} from "lucide-react";
import Link from "next/link";
import type { Paper } from "@/stores/papers-store";

interface PaperDetailModalProps {
  paper: Paper | null;
  onClose: () => void;
}

export default function PaperDetailModal({ paper, onClose }: PaperDetailModalProps) {
  if (!paper) return null;

  const statusConfig = {
    ready: { icon: CheckCircle, label: "Processed", color: "text-green-400", bg: "bg-green-500/10" },
    processing: { icon: Clock, label: "Processing", color: "text-amber-400", bg: "bg-amber-500/10" },
    error: { icon: AlertTriangle, label: "Error", color: "text-red-400", bg: "bg-red-500/10" },
  };

  const status = statusConfig[paper.status];

  return (
    <AnimatePresence>
      {paper && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl max-h-[85vh] rounded-2xl border border-purple-primary/15 bg-[#0a0a1a] shadow-2xl shadow-black/50 z-[91] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-5 border-b border-purple-primary/10">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="h-5 w-5 text-purple-light" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-white leading-tight">
                    {paper.title}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">{paper.filename}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-purple-primary/10 transition-all shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto max-h-[60vh] p-5 space-y-5">
              {/* Status & Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-purple-primary/10 bg-[#080818] p-3 text-center">
                  <span className={`inline-flex items-center gap-1 text-xs ${status.color}`}>
                    <status.icon className="h-3 w-3" />
                    {status.label}
                  </span>
                  <p className="text-[10px] text-gray-600 mt-0.5">Status</p>
                </div>
                <div className="rounded-xl border border-purple-primary/10 bg-[#080818] p-3 text-center">
                  <span className="text-sm font-semibold text-white">{paper.totalChunks}</span>
                  <p className="text-[10px] text-gray-600 mt-0.5">Chunks</p>
                </div>
                <div className="rounded-xl border border-purple-primary/10 bg-[#080818] p-3 text-center">
                  <span className={`text-sm font-semibold ${
                    paper.confidence >= 0.9 ? "text-green-400" :
                    paper.confidence >= 0.8 ? "text-amber-400" : "text-red-400"
                  }`}>
                    {paper.confidence > 0 ? `${Math.round(paper.confidence * 100)}%` : "—"}
                  </span>
                  <p className="text-[10px] text-gray-600 mt-0.5">Confidence</p>
                </div>
                <div className="rounded-xl border border-purple-primary/10 bg-[#080818] p-3 text-center">
                  <span className="text-sm font-semibold text-white">
                    {paper.wordCount > 0 ? paper.wordCount.toLocaleString() : "—"}
                  </span>
                  <p className="text-[10px] text-gray-600 mt-0.5">Words</p>
                </div>
              </div>

              {/* Abstract */}
              {paper.abstract && (
                <div>
                  <h3 className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-2">Abstract</h3>
                  <p className="text-xs text-gray-300 leading-relaxed">{paper.abstract}</p>
                </div>
              )}

              {/* Sections */}
              {paper.sections.length > 0 && (
                <div>
                  <h3 className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-2">Sections</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {paper.sections.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg text-[11px] bg-purple-primary/8 border border-purple-primary/15 text-purple-light"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Retraction Status */}
              <div>
                <h3 className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-2">Retraction Status</h3>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs ${
                  paper.retractionStatus === "clean"
                    ? "bg-green-500/10 border border-green-500/20 text-green-400"
                    : paper.retractionStatus === "retracted"
                    ? "bg-red-500/10 border border-red-500/20 text-red-400"
                    : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                }`}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {paper.retractionStatus === "clean" ? "No retraction concerns" :
                   paper.retractionStatus === "retracted" ? "Paper retracted" : "Status unknown"}
                </div>
              </div>

              {/* Metadata */}
              <div>
                <h3 className="text-[11px] uppercase tracking-wider text-gray-500 font-medium mb-2">Details</h3>
                <div className="space-y-2">
                  {[
                    { label: "Uploaded", value: new Date(paper.uploadedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) },
                    { label: "File", value: paper.filename },
                    { label: "ID", value: paper.id },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{row.label}</span>
                      <span className="text-xs text-gray-300 font-mono">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center gap-2 p-4 border-t border-purple-primary/10 bg-[#080818]">
              <Link
                href="/dashboard/viewer"
                onClick={onClose}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-primary/90 text-white text-xs font-medium transition-all"
              >
                <Eye className="h-3.5 w-3.5" />
                Open in Viewer
              </Link>
              <Link
                href="/dashboard/workflow"
                onClick={onClose}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-purple-primary/20 text-gray-300 hover:text-white hover:border-purple-primary/40 text-xs font-medium transition-all"
              >
                <GitBranch className="h-3.5 w-3.5" />
                View Workflow
              </Link>
              <Link
                href="/dashboard/citations"
                onClick={onClose}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-purple-primary/20 text-gray-300 hover:text-white hover:border-purple-primary/40 text-xs font-medium transition-all"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Validate
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
