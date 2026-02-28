import { NextRequest, NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini-key-manager";
import { buildFullPrompt } from "@/lib/agent-prompts";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { papers, aspects } = body as {
      papers: string[];
      aspects?: string[];
    };

    if (!papers || !Array.isArray(papers) || papers.length < 2) {
      return NextResponse.json(
        { error: "At least 2 papers are required for comparison" },
        { status: 400 }
      );
    }

    const defaultAspects = [
      "Architecture",
      "Pre-training Strategy",
      "Dataset",
      "Parameters",
      "Key Innovation",
      "Benchmark Performance",
      "Training Cost",
      "Limitations",
    ];

    const compareAspects = aspects || defaultAspects;

    const query = `Compare the following papers/methods: ${papers.join(", ")}.

Compare them across these aspects: ${compareAspects.join(", ")}.

Return your response as JSON with exactly this structure:
{
  "rows": [
    { "aspect": "Architecture", "values": {"Paper A": "...", "Paper B": "..."} }
  ],
  "summary": "Your overall comparison summary"
}

The keys in "values" should be the exact paper names provided. Only output valid JSON, no markdown or extra text.`;

    const prompt = buildFullPrompt("comparison", query);

    const result = await callGemini("comparison", prompt, {
      temperature: 0.3,
      maxOutputTokens: 2048,
    });

    if (!result.success) {
      // Graceful degradation with mock comparison
      return NextResponse.json({
        papers,
        comparison: {
          aspects: compareAspects,
          table: papers.map((paper) => ({
            paper,
            values: compareAspects.reduce((acc, aspect) => {
              acc[aspect] = `[Comparison data for ${paper} - ${aspect}]`;
              return acc;
            }, {} as Record<string, string>),
          })),
        },
        summary:
          "AI comparison temporarily unavailable. Please configure your Gemini API keys in Settings to enable real-time comparison.",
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

    if (parsed?.rows) {
      return NextResponse.json({
        papers,
        comparison: {
          aspects: compareAspects,
          rows: parsed.rows,
        },
        summary: parsed.summary || "See comparison table above.",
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
      papers,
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
    console.error("Compare API error:", error);
    return NextResponse.json(
      { error: "Comparison failed" },
      { status: 500 }
    );
  }
}
