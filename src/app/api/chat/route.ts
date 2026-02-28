import { NextRequest, NextResponse } from "next/server";
import { callGemini } from "@/lib/gemini-key-manager";
import {
  AgentRole,
  buildFullPrompt,
  getAgentPrompt,
  parseRouterResponse,
} from "@/lib/agent-prompts";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      message,
      agent = "auto",
      userLevel = "phd",
      paperContext,
    } = body as {
      message: string;
      agent?: string;
      userLevel?: string;
      paperContext?: string;
    };

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    let selectedAgent: AgentRole;
    let routerMeta: { confidence: number; reason: string } | null = null;

    // --- Step 1: Route the query ---
    if (agent === "auto") {
      // Use the Router Agent to pick the best specialist
      const routerPrompt = buildFullPrompt("router", message, paperContext);
      const routerResult = await callGemini("router", routerPrompt, {
        temperature: 0.1,
        maxOutputTokens: 256,
      });

      if (routerResult.success && routerResult.response) {
        const parsed = parseRouterResponse(routerResult.response);
        selectedAgent = parsed.primary_agent;
        routerMeta = {
          confidence: parsed.confidence,
          reason: parsed.reason,
        };
      } else {
        // Fallback to summarizer if router fails
        selectedAgent = "summarizer";
        routerMeta = {
          confidence: 0.3,
          reason: "Router unavailable, defaulting to summarizer",
        };
      }
    } else {
      // User explicitly selected an agent
      selectedAgent = agent as AgentRole;
    }

    // --- Step 2: Call the specialist agent ---
    const agentConfig = getAgentPrompt(selectedAgent);
    const fullPrompt = buildFullPrompt(
      selectedAgent,
      message,
      paperContext,
      userLevel
    );

    const result = await callGemini(
      selectedAgent,
      fullPrompt,
      {
        temperature: agentConfig.temperature,
        maxOutputTokens: agentConfig.maxOutputTokens,
      }
    );

    if (!result.success) {
      return NextResponse.json(
        {
          error: result.error || "AI system temporarily unavailable",
          agent: selectedAgent,
          router: routerMeta,
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      response: result.response,
      agent: selectedAgent,
      agentName: agentConfig.name,
      router: routerMeta,
      meta: {
        key_used: result.key_used,
        failover_triggered: result.failover_triggered,
        tokens_used: result.tokens_used,
        latency_ms: result.latency_ms,
        model: result.model,
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
