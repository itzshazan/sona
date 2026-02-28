import { NextResponse } from "next/server";
import { getKeyHealthStatus } from "@/lib/gemini-key-manager";

/**
 * API Key Health Status Endpoint
 * Returns the current status of all Gemini API keys
 */
export async function GET() {
  try {
    const health = getKeyHealthStatus();

    const activeKeys = health.filter(
      (k) => k.status === "active" || k.status === "near_limit"
    ).length;
    const totalKeys = health.length;
    const avgUsage =
      health.reduce(
        (sum, k) => sum + k.daily_token_usage / k.daily_limit,
        0
      ) / totalKeys;

    return NextResponse.json({
      keys: health,
      summary: {
        total: totalKeys,
        active: activeKeys,
        exhausted: totalKeys - activeKeys,
        avgUsagePercent: Math.round(avgUsage * 100),
      },
      lastChecked: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Key health check error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve key health" },
      { status: 500 }
    );
  }
}
