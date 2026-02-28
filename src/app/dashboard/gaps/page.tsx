"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Lightbulb,
  Search,
  ArrowRight,
  TrendingUp,
  Target,
  Link as LinkIcon,
  Zap,
  Star,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import ExportDropdown from "@/components/ui/ExportDropdown";
import { useActivityStore } from "@/stores/activity-store";

type ResearchGap = {
  id: string;
  gap: string;
  linked_limitation: string;
  feasibility: "HIGH" | "MEDIUM" | "LOW";
  impact_score: number;
  description: string;
  suggested_approaches: string[];
  related_papers: string[];
};

const sampleGaps: ResearchGap[] = [
  {
    id: "g1",
    gap: "Efficient Attention for Long Sequences",
    linked_limitation: "Self-attention complexity is O(n²·d), limiting applicability to long documents",
    feasibility: "HIGH",
    impact_score: 9,
    description:
      "The quadratic complexity of self-attention severely limits the Transformer's ability to process long sequences. Research into linear attention variants, sparse attention patterns, or hierarchical attention could enable processing of book-length documents.",
    suggested_approaches: [
      "Linear attention mechanisms (e.g., Performer kernel approximation)",
      "Sparse attention patterns (local + global)",
      "Hierarchical document processing with chunk-level attention",
      "Memory-augmented attention for unbounded context",
    ],
    related_papers: [
      "Linformer: Self-Attention with Linear Complexity",
      "Longformer: The Long-Document Transformer",
      "Big Bird: Transformers for Longer Sequences",
    ],
  },
  {
    id: "g2",
    gap: "Low-Resource Language Adaptation",
    linked_limitation: "Experiments conducted only on high-resource EN-DE and EN-FR language pairs",
    feasibility: "MEDIUM",
    impact_score: 8,
    description:
      "The Transformer was validated exclusively on high-resource language pairs with millions of parallel sentences. Adapting the architecture for low-resource settings where parallel data is scarce remains unexplored.",
    suggested_approaches: [
      "Unsupervised pre-training followed by fine-tuning",
      "Transfer learning from high-resource to low-resource pairs",
      "Data augmentation techniques for parallel corpora",
      "Multilingual joint training strategies",
    ],
    related_papers: [
      "Multilingual Neural Machine Translation",
      "Cross-lingual Language Model Pretraining",
    ],
  },
  {
    id: "g3",
    gap: "Architecture Search for Optimal Attention Patterns",
    linked_limitation: "Fixed 8-head parallel attention design chosen manually",
    feasibility: "HIGH",
    impact_score: 7,
    description:
      "The number of attention heads, their dimensions, and layer depth were selected through limited experimentation. Neural architecture search (NAS) could discover superior attention configurations.",
    suggested_approaches: [
      "Automated NAS for transformer hyperparameters",
      "Evolutionary search over attention head configurations",
      "Learnable attention head pruning and growing",
    ],
    related_papers: [
      "The Evolved Transformer",
      "AutoML: A Survey of the State-of-the-Art",
    ],
  },
  {
    id: "g4",
    gap: "Cross-Modal Transformer Applications",
    linked_limitation: "Paper focuses exclusively on text-based sequence transduction",
    feasibility: "MEDIUM",
    impact_score: 8,
    description:
      "The attention mechanism is modality-agnostic in principle, but the paper only evaluates on text. Extending to vision, audio, and multimodal settings could validate universality.",
    suggested_approaches: [
      "Vision Transformer (ViT) for image classification",
      "Audio spectrogram transformers",
      "Multi-modal fusion architectures",
      "Cross-attention between different modality streams",
    ],
    related_papers: [
      "An Image is Worth 16x16 Words: ViT",
      "Audio Spectrogram Transformer",
    ],
  },
  {
    id: "g5",
    gap: "Energy-Efficient Training Methods",
    linked_limitation: "Training requires 8 NVIDIA P100 GPUs, high computational cost",
    feasibility: "LOW",
    impact_score: 6,
    description:
      "Large-scale Transformer training is energy-intensive. Research into training efficiency — mixed precision, gradient checkpointing, knowledge distillation — could democratize access.",
    suggested_approaches: [
      "Mixed-precision training with loss scaling",
      "Knowledge distillation from large to small models",
      "Progressive training from small to large scale",
      "Edge-optimized transformer variants",
    ],
    related_papers: [
      "DistilBERT: A Distilled Version of BERT",
      "Training Large Neural Networks with Constant Memory",
    ],
  },
];

export default function GapsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [gaps, setGaps] = useState<ResearchGap[]>(sampleGaps);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const addEvent = useActivityStore((s) => s.addEvent);

  const handleRefreshAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/gaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperContext: "Attention Is All You Need — Transformer architecture for sequence transduction using self-attention mechanisms.",
        }),
      });
      const data = await res.json();

      if (data.analysis && typeof data.analysis === "string") {
        // Gemini returned raw text — display as a single parsed gap
        const rawGap: ResearchGap = {
          id: "api-g1",
          gap: "AI-Generated Analysis",
          linked_limitation: "See full analysis below",
          feasibility: "MEDIUM",
          impact_score: 7,
          description: data.analysis,
          suggested_approaches: ["Review the full AI analysis for specific approaches"],
          related_papers: [],
        };
        setGaps([rawGap]);
        toast({ type: "success", title: "Analysis complete", message: "AI analysis generated." });
      } else if (data.gaps && Array.isArray(data.gaps) && data.gaps.length > 0) {
        const apiGaps: ResearchGap[] = data.gaps.map(
          (g: Record<string, unknown>, i: number) => ({
            id: `api-g${i + 1}`,
            gap: (g.title as string) || (g.gap as string) || `Gap ${i + 1}`,
            linked_limitation: (g.linkedLimitation as string) || (g.linked_limitation as string) || "Identified by AI analysis",
            feasibility: (["HIGH", "MEDIUM", "LOW"].includes(g.feasibility as string)
              ? g.feasibility
              : "MEDIUM") as "HIGH" | "MEDIUM" | "LOW",
            impact_score: typeof g.impactScore === "number" ? g.impactScore : (typeof g.impact_score === "number" ? g.impact_score : 7),
            description: (g.description as string) || "",
            suggested_approaches: Array.isArray(g.suggestedApproaches)
              ? (g.suggestedApproaches as string[])
              : Array.isArray(g.suggested_approaches)
              ? (g.suggested_approaches as string[])
              : [],
            related_papers: Array.isArray(g.relatedPapers)
              ? (g.relatedPapers as string[])
              : Array.isArray(g.related_papers)
              ? (g.related_papers as string[])
              : [],
          })
        );
        addEvent({ type: "gap", title: "Research gaps identified", description: `Gap Finder found ${apiGaps.length} research directions` });
        setGaps(apiGaps);
        toast({ type: "success", title: "Analysis complete", message: `${apiGaps.length} research gaps identified.` });
      }
    } catch {
      // Keep existing gaps on error
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredGaps = gaps.filter(
    (g) =>
      g.gap.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getFeasibilityColor = (f: string) => {
    switch (f) {
      case "HIGH":
        return "text-green-400 bg-green-500/10 border-green-500/20";
      case "MEDIUM":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "LOW":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      default:
        return "";
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-t-primary flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-purple-light" />
            Research Gap Finder
          </h1>
          <p className="text-t-secondary text-sm mt-1">
            AI-identified research opportunities from your uploaded papers.
          </p>
        </div>
        <ExportDropdown
          data={{ gaps, totalGaps: gaps.length, highFeasibility: gaps.filter(g => g.feasibility === "HIGH").length }}
          filename="synora-research-gaps"
          label="Export"
          onExport={(fmt) => toast({ type: "success", title: "Exported", message: `Research gaps exported as ${fmt}` })}
        />
      </div>

      {/* Action bar */}
      <div className="flex items-center gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-t-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search research gaps..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border-theme text-t-primary placeholder-t-muted text-sm focus:outline-none focus:border-purple-primary/40 transition-colors"
          />
        </div>
        <button
          onClick={handleRefreshAnalysis}
          disabled={isAnalyzing}
          className="px-5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-primary/90 text-white text-sm font-medium transition-all glow-purple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Refresh Analysis
            </>
          )}
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-border-theme bg-surface/60 p-4">
          <div className="text-2xl font-bold text-purple-light">{gaps.length}</div>
          <div className="text-xs text-t-muted mt-0.5">Gaps Identified</div>
        </div>
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
          <div className="text-2xl font-bold text-green-400">
            {gaps.filter((g) => g.feasibility === "HIGH").length}
          </div>
          <div className="text-xs text-t-muted mt-0.5">High Feasibility</div>
        </div>
        <div className="rounded-xl border border-border-theme bg-surface/60 p-4">
          <div className="text-2xl font-bold text-amber-400">
            {gaps.length ? (gaps.reduce((a, g) => a + g.impact_score, 0) / gaps.length).toFixed(1) : "0"}
          </div>
          <div className="text-xs text-t-muted mt-0.5">Avg Impact Score</div>
        </div>
      </div>

      {/* Gap cards */}
      <div className="space-y-4">
        {filteredGaps.map((gap, i) => (
          <motion.div
            key={gap.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border border-border-theme bg-surface/60 p-6 hover:border-purple-primary/25 transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Lightbulb className="h-5 w-5 text-purple-light" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-t-primary">
                    {gap.gap}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getFeasibilityColor(
                        gap.feasibility
                      )}`}
                    >
                      {gap.feasibility} Feasibility
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-t-muted">
                      <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      Impact: {gap.impact_score}/10
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Linked limitation */}
            <div className="rounded-lg bg-purple-primary/5 border border-border-theme p-3 mb-4">
              <div className="flex items-center gap-1.5 text-[10px] text-t-muted mb-1">
                <LinkIcon className="h-3 w-3" />
                LINKED LIMITATION
              </div>
              <p className="text-xs text-gray-300">{gap.linked_limitation}</p>
            </div>

            {/* Description */}
              <p className="text-sm text-t-secondary leading-relaxed mb-4">
              {gap.description}
            </p>

            {/* Suggested approaches */}
            <div className="mb-4">
              <h4 className="text-xs font-medium text-t-secondary mb-2 flex items-center gap-1.5">
                <Target className="h-3 w-3" />
                Suggested Approaches
              </h4>
              <div className="space-y-1.5">
                {gap.suggested_approaches.map((approach, j) => (
                  <div
                    key={j}
                    className="flex items-start gap-2 text-xs text-t-secondary"
                  >
                    <ArrowRight className="h-3 w-3 text-purple-light shrink-0 mt-0.5" />
                    {approach}
                  </div>
                ))}
              </div>
            </div>

            {/* Related papers */}
            <div>
              <h4 className="text-xs font-medium text-t-secondary mb-2">
                Related Papers
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {gap.related_papers.map((paper, j) => (
                  <span
                    key={j}
                    className="text-[10px] px-2 py-1 rounded-full bg-purple-primary/10 border border-purple-primary/15 text-purple-light"
                  >
                    {paper}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
