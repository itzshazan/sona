"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Search,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import ExportDropdown from "@/components/ui/ExportDropdown";
import { useActivityStore } from "@/stores/activity-store";

type Verdict = "SUPPORTED" | "PARTIALLY_SUPPORTED" | "UNSUPPORTED";

type Citation = {
  id: string;
  claim: string;
  verdict: Verdict;
  confidence: number;
  supporting_quote: string;
  page_number: number;
  evidence_chain: string[];
  retraction_status: "clean" | "concern" | "retracted";
  retraction_reason?: string;
  doi?: string;
};

const sampleCitations: Citation[] = [
  {
    id: "c1",
    claim: "Transformer architecture reduces training time by 30%",
    verdict: "SUPPORTED",
    confidence: 94,
    supporting_quote:
      "training time decreased by 30% compared to best reported RNN-based models",
    page_number: 5,
    evidence_chain: [
      "Retrieved context from Section 3.2",
      "Direct textual match found",
      "Quantitative claim verified against source data",
    ],
    retraction_status: "clean",
    doi: "10.48550/arXiv.1706.03762",
  },
  {
    id: "c2",
    claim: "Self-attention has O(n) computational complexity",
    verdict: "UNSUPPORTED",
    confidence: 12,
    supporting_quote:
      "Self-attention layers...complexity per layer is O(n² · d) where n is the sequence length",
    page_number: 4,
    evidence_chain: [
      "Retrieved context from Table 1",
      "Claim states O(n) but source shows O(n²·d)",
      "Direct contradiction found",
    ],
    retraction_status: "clean",
    doi: "10.48550/arXiv.1706.03762",
  },
  {
    id: "c3",
    claim: "The model achieves 28.4 BLEU on WMT EN-DE translation",
    verdict: "SUPPORTED",
    confidence: 98,
    supporting_quote:
      "The big transformer model outperforms the best previously reported models...achieving a new state of the art BLEU score of 28.4",
    page_number: 7,
    evidence_chain: [
      "Retrieved context from Table 2 and Section 5.1",
      "Exact numerical match found",
      "Cross-referenced with reported results table",
    ],
    retraction_status: "clean",
    doi: "10.48550/arXiv.1706.03762",
  },
  {
    id: "c4",
    claim: "Multi-head attention uses 8 parallel attention heads",
    verdict: "SUPPORTED",
    confidence: 96,
    supporting_quote: "we employ h = 8 parallel attention layers, or heads",
    page_number: 4,
    evidence_chain: [
      "Retrieved context from Section 3.2.2",
      "Direct parameter specification matched",
    ],
    retraction_status: "clean",
    doi: "10.48550/arXiv.1706.03762",
  },
  {
    id: "c5",
    claim:
      "The model was trained on the CIFAR-10 dataset for image classification",
    verdict: "UNSUPPORTED",
    confidence: 5,
    supporting_quote:
      "We trained on the standard WMT 2014 English-German dataset",
    page_number: 7,
    evidence_chain: [
      "No mention of CIFAR-10 in any retrieved context",
      "Paper focuses on machine translation, not image classification",
      "Claim appears fabricated relative to source paper",
    ],
    retraction_status: "clean",
    doi: "10.48550/arXiv.1706.03762",
  },
  {
    id: "c6",
    claim: "Positional encoding uses sinusoidal functions",
    verdict: "PARTIALLY_SUPPORTED",
    confidence: 78,
    supporting_quote:
      "We use sine and cosine functions of different frequencies...We also experimented with using learned positional embeddings",
    page_number: 6,
    evidence_chain: [
      "Sinusoidal encoding confirmed in Section 3.5",
      "However paper also experiments with learned embeddings",
      "Claim is partially complete — missing alternative approach",
    ],
    retraction_status: "concern",
    retraction_reason: "Expression of concern raised regarding reproducibility of positional encoding results",
  },
];

export default function CitationsPage() {
  const [expandedId, setExpandedId] = useState<string | null>("c1");
  const [claimInput, setClaimInput] = useState("");
  const [citations, setCitations] = useState<Citation[]>(sampleCitations);
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();
  const addEvent = useActivityStore((s) => s.addEvent);

  const handleValidate = async () => {
    if (!claimInput.trim()) return;
    setIsValidating(true);
    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: claimInput }),
      });
      const data = await res.json();
      if (!data.error) {
        // Parse verdict/confidence from Gemini raw text if needed
        let verdict: Verdict = data.verdict || "PARTIALLY_SUPPORTED";
        let confidence = typeof data.confidence === "number" ? Math.round(data.confidence * 100) : 50;
        let evidenceChain: string[] = [];
        let supportingQuote = "No direct quote extracted.";

        if (data.analysis && typeof data.analysis === "string" && !data.verdict) {
          // Gemini returned raw text — parse structured info
          const raw = data.analysis;
          if (/\bSUPPORTED\b/i.test(raw) && !/PARTIALLY|UNSUPPORTED/i.test(raw)) verdict = "SUPPORTED";
          else if (/UNSUPPORTED/i.test(raw)) verdict = "UNSUPPORTED";
          else verdict = "PARTIALLY_SUPPORTED";
          const confMatch = raw.match(/confidence[:\s]*(\d+)/i);
          if (confMatch) confidence = parseInt(confMatch[1]);
          evidenceChain = [data.analysis.slice(0, 200)];
        } else {
          // Fallback structured response
          if (data.evidenceChain) {
            evidenceChain = Array.isArray(data.evidenceChain)
              ? data.evidenceChain.map((e: { description?: string } | string) =>
                  typeof e === "string" ? e : e.description || JSON.stringify(e)
                )
              : [];
          }
        }

        const newCitation: Citation = {
          id: `c${Date.now()}`,
          claim: claimInput,
          verdict,
          confidence,
          supporting_quote: supportingQuote,
          page_number: 1,
          evidence_chain: evidenceChain.length > 0 ? evidenceChain : ["AI analysis completed"],
          retraction_status: "clean",
          doi: data.references?.[0]?.doi,
        };
        setCitations((prev) => [newCitation, ...prev]);
        setExpandedId(newCitation.id);
        setClaimInput("");
        addEvent({ type: "validation", title: "Citation validated", description: `"${claimInput.slice(0, 60)}..." — ${newCitation.verdict} (${newCitation.confidence}%)` });
        toast({ type: "success", title: "Claim validated", message: `Verdict: ${newCitation.verdict.replace("_", " ")} (${newCitation.confidence}% confidence)` });
      }
    } catch {
      // Fallback: add mock validation if API fails
      const fallback: Citation = {
        id: `c${Date.now()}`,
        claim: claimInput,
        verdict: "PARTIALLY_SUPPORTED",
        confidence: 45,
        supporting_quote: "Unable to verify — API unavailable. Manual review recommended.",
        page_number: 1,
        evidence_chain: [
          "API request failed",
          "Fallback mock validation generated",
          "Manual verification recommended",
        ],
        retraction_status: "clean",
      };
      setCitations((prev) => [fallback, ...prev]);
      setExpandedId(fallback.id);
      setClaimInput("");
      toast({ type: "warning", title: "Fallback validation", message: "API unavailable — mock result generated." });
    } finally {
      setIsValidating(false);
    }
  };

  const getVerdictConfig = (verdict: Verdict) => {
    switch (verdict) {
      case "SUPPORTED":
        return {
          icon: CheckCircle,
          label: "Supported",
          color: "text-green-400",
          bg: "bg-green-500/10 border-green-500/20",
          badge: "badge-verified",
        };
      case "PARTIALLY_SUPPORTED":
        return {
          icon: AlertTriangle,
          label: "Partially Supported",
          color: "text-amber-400",
          bg: "bg-amber-500/10 border-amber-500/20",
          badge: "badge-caution",
        };
      case "UNSUPPORTED":
        return {
          icon: XCircle,
          label: "Unsupported",
          color: "text-red-400",
          bg: "bg-red-500/10 border-red-500/20",
          badge: "badge-retracted",
        };
    }
  };

  const supported = citations.filter((c) => c.verdict === "SUPPORTED").length;
  const partial = citations.filter((c) => c.verdict === "PARTIALLY_SUPPORTED").length;
  const unsupported = citations.filter((c) => c.verdict === "UNSUPPORTED").length;
  const avgConfidence = citations.length
    ? Math.round(citations.reduce((a, c) => a + c.confidence, 0) / citations.length)
    : 0;

  return (
    <div className="p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-t-primary flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-purple-light" />
            Citation Validation
          </h1>
          <p className="text-t-secondary text-sm mt-1">
            Verify claims against source papers with evidence chains.
          </p>
        </div>
        <ExportDropdown
          data={{ citations, summary: { total: citations.length, supported, partial, unsupported, avgConfidence } }}
          filename="synora-citations"
          label="Export"
          onExport={(fmt) => toast({ type: "success", title: "Exported", message: `Citations exported as ${fmt}` })}
        />
      </div>

      {/* Claim input */}
      <div className="rounded-2xl border border-border-theme bg-surface/60 p-5 mb-6">
        <label className="block text-xs font-medium text-t-secondary mb-2">
          Validate a Claim
        </label>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              value={claimInput}
              onChange={(e) => setClaimInput(e.target.value)}
              placeholder="Enter a claim to verify against uploaded papers..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy border border-border-theme text-t-primary placeholder-t-muted text-sm focus:outline-none focus:border-purple-primary/40 transition-colors"
            />
          </div>
          <button
            onClick={handleValidate}
            disabled={isValidating || !claimInput.trim()}
            className="px-5 py-2.5 rounded-xl bg-purple-primary hover:bg-purple-primary/90 text-white text-sm font-medium transition-all glow-purple flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isValidating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Validating...
              </>
            ) : (
              <>
                Validate
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Supported", value: supported, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
          { label: "Partial", value: partial, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
          { label: "Unsupported", value: unsupported, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
          { label: "Avg Confidence", value: `${avgConfidence}%`, color: "text-purple-light", bg: "bg-purple-500/10 border-purple-500/20" },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border p-4 ${stat.bg}`}
          >
            <div className={`text-2xl font-bold ${stat.color}`}>
              {stat.value}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Citations list */}
      <div className="space-y-3">
        {citations.map((citation, i) => {
          const config = getVerdictConfig(citation.verdict);
          const isExpanded = expandedId === citation.id;

          return (
            <motion.div
              key={citation.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border-theme bg-surface/60 overflow-hidden"
            >
              {/* Header */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : citation.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-surface-hover transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <config.icon className={`h-5 w-5 shrink-0 ${config.color}`} />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-t-primary truncate">
                      &ldquo;{citation.claim}&rdquo;
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`${config.badge} text-[10px] px-2 py-0.5 rounded-full`}>
                        {config.label}
                      </span>
                      <span className="text-[10px] text-t-muted">
                        {citation.confidence}% confidence
                      </span>
                      <span className="text-[10px] text-t-muted">
                        · Page {citation.page_number}
                      </span>
                    </div>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-500 shrink-0" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500 shrink-0" />
                )}
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  className="border-t border-purple-primary/5"
                >
                  <div className="p-5 space-y-4">
                    {/* Evidence chain */}
                    <div>
                      <h4 className="text-xs font-medium text-t-secondary mb-3">
                        EVIDENCE CHAIN
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-xs">
                          <div className="w-5 h-5 rounded-full bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[8px] text-purple-light">1</span>
                          </div>
                          <div className="text-gray-300">
                            <strong>User Claim:</strong> &ldquo;{citation.claim}&rdquo;
                          </div>
                        </div>
                        <div className="ml-2.5 w-px h-3 bg-purple-primary/20" />
                        <div className="flex items-start gap-2 text-xs">
                          <div className="w-5 h-5 rounded-full bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-[8px] text-purple-light">2</span>
                          </div>
                          <div className="text-gray-300">
                            <strong>Retrieved Context:</strong> &ldquo;{citation.supporting_quote}&rdquo;
                            <span className="text-gray-500 ml-1">
                              (Page {citation.page_number})
                            </span>
                          </div>
                        </div>
                        <div className="ml-2.5 w-px h-3 bg-purple-primary/20" />
                        {citation.evidence_chain.map((step, j) => (
                          <div key={j}>
                            <div className="flex items-start gap-2 text-xs">
                              <div className="w-5 h-5 rounded-full bg-purple-primary/10 border border-purple-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-[8px] text-purple-light">
                                  {j + 3}
                                </span>
                              </div>
                              <div className="text-gray-400">{step}</div>
                            </div>
                            {j < citation.evidence_chain.length - 1 && (
                              <div className="ml-2.5 w-px h-3 bg-purple-primary/20" />
                            )}
                          </div>
                        ))}
                        <div className="ml-2.5 w-px h-3 bg-purple-primary/20" />
                        <div className="flex items-start gap-2 text-xs">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${config.bg}`}>
                            <config.icon className={`h-3 w-3 ${config.color}`} />
                          </div>
                          <div className={`font-medium ${config.color}`}>
                            Verdict: {config.label} ({citation.confidence}%
                            Confidence)
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Retraction status */}
                    <div className="rounded-xl border border-border-theme bg-navy p-4">
                      <h4 className="text-xs font-medium text-t-secondary mb-2">
                        RETRACTION STATUS
                      </h4>
                      <div className="flex items-center gap-2">
                        {citation.retraction_status === "clean" ? (
                          <span className="badge-verified text-xs px-2 py-0.5 rounded-full">
                            🟢 Verified Clean
                          </span>
                        ) : citation.retraction_status === "concern" ? (
                          <span className="badge-caution text-xs px-2 py-0.5 rounded-full">
                            🟡 Expression of Concern
                          </span>
                        ) : (
                          <span className="badge-retracted text-xs px-2 py-0.5 rounded-full">
                            🔴 Retracted
                          </span>
                        )}
                        {citation.doi && (
                          <a
                            href={`https://doi.org/${citation.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[10px] text-purple-light hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            DOI
                          </a>
                        )}
                      </div>
                      {citation.retraction_reason && (
                        <p className="text-xs text-gray-500 mt-2">
                          {citation.retraction_reason}
                        </p>
                      )}
                    </div>

                    {/* Confidence bar */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-t-secondary">Confidence Score</span>
                        <span className={config.color}>{citation.confidence}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            citation.confidence >= 80
                              ? "bg-green-500"
                              : citation.confidence >= 50
                              ? "bg-amber-500"
                              : "bg-red-500"
                          }`}
                          style={{ width: `${citation.confidence}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
