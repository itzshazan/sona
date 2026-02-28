"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, FileText, ArrowRight, Plus, X, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import ExportDropdown from "@/components/ui/ExportDropdown";
import { usePapersStore } from "@/stores/papers-store";
import { useActivityStore } from "@/stores/activity-store";

type ComparisonRow = {
  aspect: string;
  values: Record<string, string>;
};

const sampleComparison = {
  papers: [
    { id: "a", name: "Transformer (Vaswani et al.)" },
    { id: "b", name: "BERT (Devlin et al.)" },
    { id: "c", name: "GPT-2 (Radford et al.)" },
  ],
  rows: [
    {
      aspect: "Architecture",
      values: {
        a: "Encoder-Decoder",
        b: "Encoder-only",
        c: "Decoder-only",
      },
    },
    {
      aspect: "Pre-training",
      values: {
        a: "Supervised (MT)",
        b: "MLM + NSP",
        c: "Autoregressive LM",
      },
    },
    {
      aspect: "Dataset",
      values: {
        a: "WMT 2014 (4.5M pairs)",
        b: "BooksCorpus + Wikipedia",
        c: "WebText (40GB)",
      },
    },
    {
      aspect: "Parameters",
      values: { a: "65M", b: "340M (Large)", c: "1.5B" },
    },
    {
      aspect: "Key Innovation",
      values: {
        a: "Self-attention mechanism",
        b: "Bidirectional context",
        c: "Zero-shot task transfer",
      },
    },
    {
      aspect: "Benchmark",
      values: {
        a: "28.4 BLEU (EN-DE)",
        b: "GLUE: 80.5",
        c: "Perplexity: 18.3",
      },
    },
    {
      aspect: "Training Cost",
      values: {
        a: "8 P100 GPUs, 3.5 days",
        b: "16 TPU chips, 4 days",
        c: "256 TPU v3 cores",
      },
    },
    {
      aspect: "Sequence Length",
      values: { a: "512 tokens", b: "512 tokens", c: "1024 tokens" },
    },
  ] as ComparisonRow[],
  summary:
    "The Transformer introduced the foundational self-attention architecture. BERT extended this with bidirectional pre-training for NLU tasks. GPT-2 demonstrated the power of large-scale autoregressive language modeling for zero-shot transfer. Each represents a distinct philosophical approach to leveraging the Transformer architecture.",
};

export default function ComparePage() {
  const [selectedPapers, setSelectedPapers] = useState(sampleComparison.papers);
  const [rows, setRows] = useState<ComparisonRow[]>(sampleComparison.rows);
  const [summary, setSummary] = useState(sampleComparison.summary);
  const [isComparing, setIsComparing] = useState(false);
  const [showPaperPicker, setShowPaperPicker] = useState(false);
  const [apiMeta, setApiMeta] = useState<{ tokens?: number; latency?: string } | null>(null);
  const { toast } = useToast();
  const storePapers = usePapersStore((s) => s.papers);
  const addEvent = useActivityStore((s) => s.addEvent);

  const handleAddPaper = (title: string) => {
    const newId = String.fromCharCode(97 + selectedPapers.length); // a, b, c, d...
    setSelectedPapers((prev) => [...prev, { id: newId, name: title }]);
    setShowPaperPicker(false);
  };

  const handleRemovePaper = (paperId: string) => {
    if (selectedPapers.length <= 2) return;
    setSelectedPapers((prev) => prev.filter((p) => p.id !== paperId));
    setRows((prev) =>
      prev.map((row) => {
        const newValues = { ...row.values };
        delete newValues[paperId];
        return { ...row, values: newValues };
      })
    );
  };

  const handleAICompare = async () => {
    if (selectedPapers.length < 2) return;
    setIsComparing(true);
    const start = Date.now();
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          papers: selectedPapers.map((p) => p.name),
        }),
      });
      const data = await res.json();
      const latency = Date.now() - start;

      if (data.analysis && typeof data.analysis === "string") {
        // Gemini returned raw text — parse into structured comparison
        const lines = data.analysis.split("\n").filter((l: string) => l.trim());
        const parsedRows: ComparisonRow[] = [];
        const aspects = ["Architecture", "Pre-training", "Dataset", "Parameters", "Key Innovation", "Benchmark", "Training Cost", "Limitations"];
        for (const aspect of aspects) {
          const values: Record<string, string> = {};
          selectedPapers.forEach((p, idx) => {
            const regex = new RegExp(`${aspect}[^\\n]*${p.name.split(" ")[0]}[:\\s]*([^\\n|]+)`, "i");
            const match = data.analysis.match(regex);
            values[p.id] = match ? match[1].trim() : "See analysis";
          });
          parsedRows.push({ aspect, values });
        }
        setRows(parsedRows.length > 0 ? parsedRows : rows);
        setSummary(data.analysis);
        setApiMeta({
          tokens: data.meta?.tokens_used,
          latency: `${latency}ms`,
        });
        addEvent({ type: "comparison", title: "Paper comparison complete", description: `Compared ${selectedPapers.length} papers in ${latency}ms` });
        toast({ type: "success", title: "Comparison complete", message: `Generated in ${latency}ms` });
      } else if (data.comparison) {
        // Structured response from API (Gemini JSON or fallback)
        if (Array.isArray(data.comparison.rows)) {
          // Gemini returned parsed JSON with rows: [{aspect, values: {paperName: value}}]
          const transformedRows: ComparisonRow[] = data.comparison.rows.map(
            (row: { aspect: string; values: Record<string, string> }) => {
              const values: Record<string, string> = {};
              selectedPapers.forEach((p) => {
                // Try matching by paper name key
                values[p.id] = row.values[p.name] || row.values[p.id] || "—";
              });
              return { aspect: row.aspect, values };
            }
          );
          setRows(transformedRows);
        } else if (Array.isArray(data.comparison.table)) {
          const aspects = data.comparison.aspects || [];
          const transformedRows: ComparisonRow[] = aspects.map((aspect: string) => {
            const values: Record<string, string> = {};
            data.comparison.table.forEach((entry: { paper: string; values: Record<string, string> }) => {
              const matchedPaper = selectedPapers.find((p) => p.name === entry.paper);
              if (matchedPaper) {
                values[matchedPaper.id] = entry.values[aspect] || "—";
              }
            });
            return { aspect, values };
          });
          setRows(transformedRows);
        }
        if (data.summary) {
          setSummary(data.summary);
        }
        setApiMeta({
          tokens: data.meta?.totalTokens,
          latency: `${latency}ms`,
        });
        toast({ type: "success", title: "Comparison complete", message: `Generated in ${latency}ms` });
      }
    } catch {
      toast({ type: "error", title: "Comparison failed", message: "API error — showing cached data." });
    } finally {
      setIsComparing(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-t-primary flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-purple-light" />
            Method Comparison
          </h1>
          <p className="text-t-secondary text-sm mt-1">
            Compare methodologies, datasets, and results across papers side by
            side.
          </p>
        </div>
        <ExportDropdown
          data={{ papers: selectedPapers, comparison: rows, summary }}
          filename="synora-comparison"
          label="Export"
          onExport={(fmt) => toast({ type: "success", title: "Exported", message: `Comparison exported as ${fmt}` })}
        />
      </div>

      {/* Selected papers */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {selectedPapers.map((paper) => (
          <div
            key={paper.id}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-primary/10 border border-purple-primary/20"
          >
            <FileText className="h-3 w-3 text-purple-light" />
            <span className="text-xs text-t-primary font-medium">{paper.name}</span>
            <button
              onClick={() => handleRemovePaper(paper.id)}
              className="text-gray-500 hover:text-white disabled:opacity-30"
              disabled={selectedPapers.length <= 2}
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          onClick={() => setShowPaperPicker(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-purple-primary/20 text-gray-500 hover:text-purple-light hover:border-purple-primary/40 transition-all text-xs"
        >
          <Plus className="h-3 w-3" />
          Add Paper
        </button>
        {showPaperPicker && (
          <div className="absolute z-50 mt-10 bg-surface border border-border-theme rounded-xl shadow-xl p-2 min-w-[250px]">
            <div className="text-xs text-t-muted px-2 py-1 mb-1">Select a paper:</div>
            {storePapers.filter((sp) => !selectedPapers.some((sel) => sel.name === sp.title)).length === 0 ? (
              <div className="text-xs text-t-muted px-2 py-2">No more papers available</div>
            ) : (
              storePapers
                .filter((sp) => !selectedPapers.some((sel) => sel.name === sp.title))
                .map((sp) => (
                  <button
                    key={sp.id}
                    onClick={() => handleAddPaper(sp.title)}
                    className="w-full text-left text-xs text-t-primary px-2 py-1.5 rounded-lg hover:bg-purple-primary/10 transition-colors truncate"
                  >
                    {sp.title}
                  </button>
                ))
            )}
            <button
              onClick={() => setShowPaperPicker(false)}
              className="w-full text-left text-xs text-t-muted px-2 py-1.5 mt-1 border-t border-border-theme"
            >
              Cancel
            </button>
          </div>
        )}
        <button
          onClick={handleAICompare}
          disabled={isComparing || selectedPapers.length < 2}
          className="ml-auto flex items-center gap-2 px-4 py-1.5 rounded-lg bg-purple-primary hover:bg-purple-primary/90 text-white text-xs font-medium transition-all glow-purple disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isComparing ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Comparing...
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3" />
              AI Compare
            </>
          )}
        </button>
      </div>

      {/* Comparison Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border-theme bg-surface/60 overflow-hidden mb-6"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-theme">
                <th className="text-left text-xs font-medium text-t-muted uppercase px-5 py-3 bg-surface sticky left-0">
                  Aspect
                </th>
                {selectedPapers.map((paper) => (
                  <th
                    key={paper.id}
                    className="text-left text-xs font-medium text-purple-light px-5 py-3 min-w-[200px]"
                  >
                    {paper.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-theme">
              {rows.map((row, i) => (
                <motion.tr
                  key={row.aspect}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-surface-hover transition-colors"
                >
                  <td className="px-5 py-3 text-sm font-medium text-t-primary bg-surface/80 sticky left-0">
                    {row.aspect}
                  </td>
                  {selectedPapers.map((paper) => (
                    <td
                      key={paper.id}
                      className="px-5 py-3 text-sm text-t-secondary"
                    >
                      {row.values[paper.id] || "—"}
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* AI Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl border border-border-theme bg-surface/60 p-6"
      >
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center">
            <BarChart3 className="h-4 w-4 text-purple-light" />
          </div>
          <h3 className="text-sm font-semibold text-t-primary">AI Comparison Summary</h3>
        </div>
        <p className="text-sm text-t-secondary leading-relaxed">
          {summary}
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-t-muted">
          <span>Generated by Gemini Pro</span>
          <span>·</span>
          <span>{apiMeta?.tokens || "1,054"} tokens</span>
          <span>·</span>
          <span>{apiMeta?.latency || "842ms"} latency</span>
        </div>
      </motion.div>
    </div>
  );
}
