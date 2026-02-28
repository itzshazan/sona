import { NextRequest, NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini-key-manager";
import { buildFullPrompt } from "@/lib/agent-prompts";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paperContext, focusArea } = body as {
      paperContext?: string;
      focusArea?: string;
    };

    const query = focusArea
      ? `Identify research gaps related to: "${focusArea}". Find 3-5 specific gaps with feasibility assessments, impact scores, and suggested approaches.

Return your response as JSON:
{
  "gaps": [
    {
      "title": "...",
      "feasibility": "HIGH" | "MEDIUM" | "LOW",
      "impactScore": <number 1-10>,
      "description": "...",
      "linkedLimitation": "...",
      "suggestedApproaches": ["...", "..."],
      "relatedPapers": ["...", "..."]
    }
  ]
}
Only output valid JSON, no markdown or extra text.`
      : `Identify 3-5 research gaps from this paper. For each gap provide: title, feasibility (HIGH/MEDIUM/LOW), impact score (1-10), description, linked limitation, suggested approaches, and related papers.

Return your response as JSON:
{
  "gaps": [
    {
      "title": "...",
      "feasibility": "HIGH" | "MEDIUM" | "LOW",
      "impactScore": <number 1-10>,
      "description": "...",
      "linkedLimitation": "...",
      "suggestedApproaches": ["...", "..."],
      "relatedPapers": ["...", "..."]
    }
  ]
}
Only output valid JSON, no markdown or extra text.`;

    const prompt = buildFullPrompt("gap-finder", query, paperContext);

    const result = await callGemini("gap-finder", prompt, {
      temperature: 0.5,
      maxOutputTokens: 2048,
    });

    if (!result.success) {
      // Graceful degradation with mock data
      return NextResponse.json({
        gaps: [
          {
            id: "gap_1",
            title: "Efficient Attention for Long Sequences",
            feasibility: "HIGH",
            impactScore: 8.5,
            description:
              "Current self-attention has O(n²) complexity. Exploring linear attention mechanisms while maintaining quality.",
            linkedLimitation:
              "Section 4 acknowledges quadratic memory growth for sequences >1024 tokens.",
            suggestedApproaches: [
              "Sparse attention patterns",
              "Linear attention via kernel approximation",
              "Hierarchical attention with chunking",
            ],
            relatedPapers: ["Linformer", "Performer", "Longformer"],
          },
          {
            id: "gap_2",
            title: "Low-Resource Language Adaptation",
            feasibility: "MEDIUM",
            impactScore: 7.2,
            description:
              "Transformer-based models trained mainly on English. Transfer learning to low-resource languages remains underexplored.",
            linkedLimitation:
              "Training data limited to WMT English-German and English-French pairs.",
            suggestedApproaches: [
              "Cross-lingual pre-training",
              "Few-shot translation",
              "Multilingual vocabulary sharing",
            ],
            relatedPapers: ["mBERT", "XLM-R", "NLLB"],
          },
          {
            id: "gap_3",
            title: "Architecture Search for Transformers",
            feasibility: "LOW",
            impactScore: 9.0,
            description:
              "Hyperparameters (N, d_model, h) are manually tuned. Neural Architecture Search could discover better configurations.",
            linkedLimitation:
              "Paper uses fixed architecture (N=6, d_model=512) without exploring alternatives.",
            suggestedApproaches: [
              "Differentiable NAS for attention heads",
              "Evolutionary search over layer configurations",
              "Hardware-aware architecture optimization",
            ],
            relatedPapers: ["EfficientNet NAS", "AutoML-Zero", "DARTS"],
          },
        ],
        summary: {
          totalGaps: 3,
          highFeasibility: 1,
          avgImpact: 8.2,
        },
        meta: {
          model: "gemini-pro",
          fallback: true,
        },
      });
    }

    // Try to parse Gemini response as JSON
    let parsed;
    try {
      const cleaned = (result.response ?? "").replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = null;
    }

    if (parsed?.gaps && Array.isArray(parsed.gaps)) {
      return NextResponse.json({
        gaps: parsed.gaps.map((g: Record<string, unknown>, i: number) => ({
          id: `gap_${i + 1}`,
          title: g.title || `Gap ${i + 1}`,
          feasibility: g.feasibility || "MEDIUM",
          impactScore: g.impactScore || 7,
          description: g.description || "",
          linkedLimitation: g.linkedLimitation || "",
          suggestedApproaches: g.suggestedApproaches || [],
          relatedPapers: g.relatedPapers || [],
        })),
        meta: {
          key_used: result.key_used,
          failover_triggered: result.failover_triggered,
          tokens_used: result.tokens_used,
          latency_ms: result.latency_ms,
          model: result.model,
        },
      });
    }

    return NextResponse.json({
      analysis: result.response,
      meta: {
        key_used: result.key_used,
        failover_triggered: result.failover_triggered,
        tokens_used: result.tokens_used,
        latency_ms: result.latency_ms,
        model: result.model,
      },
    });
  } catch (error) {
    console.error("Gaps API error:", error);
    return NextResponse.json(
      { error: "Gap analysis failed" },
      { status: 500 }
    );
  }
}
