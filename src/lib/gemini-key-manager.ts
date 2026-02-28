import { generateLocalResponse } from "@/lib/local-responder";

/**
 * Gemini Multi-Key Manager with Automatic Failover
 *
 * Features:
 * - Feature-level key allocation
 * - Automatic backup switching on failure
 * - Usage tracking per key
 * - Smart rotation when usage > 80%
 * - Health status monitoring
 */

export type KeyStatus = "active" | "near_limit" | "exhausted" | "disabled";

export type KeyHealth = {
  key_id: string;
  daily_token_usage: number;
  daily_limit: number;
  last_used_timestamp: string;
  status: KeyStatus;
  error_count: number;
};

export type FeatureKeyAllocation = {
  feature: string;
  primary: string;
  backup: string;
  tertiary?: string;
};

// Feature-level key allocation map
const keyAllocations: FeatureKeyAllocation[] = [
  { feature: "router", primary: "KEY_1", backup: "KEY_2" },
  { feature: "summarizer", primary: "KEY_2", backup: "KEY_3" },
  { feature: "fact-checker", primary: "KEY_3", backup: "KEY_4" },
  { feature: "critic", primary: "KEY_3", backup: "KEY_1" },
  { feature: "gap-finder", primary: "KEY_4", backup: "KEY_1" },
  { feature: "comparison", primary: "KEY_1", backup: "KEY_3" },
  { feature: "literature", primary: "KEY_2", backup: "KEY_4" },
];

// In-memory key health tracker (in production, use database)
const keyHealthMap: Map<string, KeyHealth> = new Map([
  [
    "KEY_1",
    {
      key_id: "KEY_1",
      daily_token_usage: 4500,
      daily_limit: 10000,
      last_used_timestamp: new Date().toISOString(),
      status: "active",
      error_count: 0,
    },
  ],
  [
    "KEY_2",
    {
      key_id: "KEY_2",
      daily_token_usage: 7200,
      daily_limit: 10000,
      last_used_timestamp: new Date().toISOString(),
      status: "active",
      error_count: 0,
    },
  ],
  [
    "KEY_3",
    {
      key_id: "KEY_3",
      daily_token_usage: 8500,
      daily_limit: 10000,
      last_used_timestamp: new Date().toISOString(),
      status: "near_limit",
      error_count: 0,
    },
  ],
  [
    "KEY_4",
    {
      key_id: "KEY_4",
      daily_token_usage: 3000,
      daily_limit: 10000,
      last_used_timestamp: new Date().toISOString(),
      status: "active",
      error_count: 0,
    },
  ],
]);

// Get the actual API key value from environment variables
function getKeyValue(keyId: string): string {
  const envMap: Record<string, string | undefined> = {
    KEY_1: process.env.GEMINI_KEY_1,
    KEY_2: process.env.GEMINI_KEY_2,
    KEY_3: process.env.GEMINI_KEY_3,
    KEY_4: process.env.GEMINI_KEY_4,
  };
  return envMap[keyId] || "";
}

// Determine if a key is available for use
function isKeyAvailable(keyId: string): boolean {
  const health = keyHealthMap.get(keyId);
  if (!health) return false;
  return health.status !== "exhausted" && health.status !== "disabled";
}

// Check if key should be rotated (>80% usage)
function shouldRotate(keyId: string): boolean {
  const health = keyHealthMap.get(keyId);
  if (!health) return true;
  return health.daily_token_usage / health.daily_limit > 0.8;
}

// Get the least-used available key
function getLeastUsedKey(): string | null {
  let bestKey: string | null = null;
  let lowestUsage = Infinity;

  keyHealthMap.forEach((health, keyId) => {
    if (isKeyAvailable(keyId) && health.daily_token_usage < lowestUsage) {
      lowestUsage = health.daily_token_usage;
      bestKey = keyId;
    }
  });

  return bestKey;
}

// Mark a key as temporarily unavailable
function markKeyFailed(keyId: string): void {
  const health = keyHealthMap.get(keyId);
  if (health) {
    health.error_count += 1;
    if (health.error_count >= 3) {
      health.status = "exhausted";
    }
  }
}

// Update token usage after a successful call
function updateUsage(keyId: string, tokensUsed: number): void {
  const health = keyHealthMap.get(keyId);
  if (health) {
    health.daily_token_usage += tokensUsed;
    health.last_used_timestamp = new Date().toISOString();
    if (health.daily_token_usage / health.daily_limit > 0.8) {
      health.status = "near_limit";
    }
    if (health.daily_token_usage >= health.daily_limit) {
      health.status = "exhausted";
    }
  }
}

export type GeminiCallResult = {
  success: boolean;
  response?: string;
  key_used: string;
  failover_triggered: boolean;
  tokens_used?: number;
  latency_ms?: number;
  model: string;
  error?: string;
};

/**
 * Main function to call Gemini API with failover support
 */
export async function callGemini(
  feature: string,
  prompt: string,
  config?: {
    temperature?: number;
    maxOutputTokens?: number;
  }
): Promise<GeminiCallResult> {
  const allocation = keyAllocations.find((a) => a.feature === feature);
  if (!allocation) {
    // No key allocation for this feature — use local fallback
    const localResponse = generateLocalResponse(feature, prompt);
    return {
      success: true,
      response: localResponse,
      key_used: "local-fallback",
      failover_triggered: true,
      tokens_used: 0,
      latency_ms: 1,
      model: "local-fallback",
    };
  }

  // Determine key order: primary, backup, tertiary, round-robin fallback
  const keyOrder = [
    allocation.primary,
    allocation.backup,
    ...(allocation.tertiary ? [allocation.tertiary] : []),
  ];

  // Smart rotation: if primary is >80% used, try least-used key first
  if (shouldRotate(allocation.primary)) {
    const leastUsed = getLeastUsedKey();
    if (leastUsed && !keyOrder.includes(leastUsed)) {
      keyOrder.unshift(leastUsed);
    }
  }

  let failoverTriggered = false;

  for (let i = 0; i < keyOrder.length; i++) {
    const keyId = keyOrder[i];
    if (!isKeyAvailable(keyId)) continue;

    const apiKey = getKeyValue(keyId);
    if (!apiKey) continue;

    if (i > 0) failoverTriggered = true;

    const startTime = Date.now();

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: prompt }],
              },
            ],
            generationConfig: {
              temperature: config?.temperature ?? 0.2,
              maxOutputTokens: config?.maxOutputTokens ?? 2048,
            },
          }),
          signal: AbortSignal.timeout(30000),
        }
      );

      const latency = Date.now() - startTime;

      if (!response.ok) {
        const status = response.status;
        if (status === 429 || status === 401 || status >= 500) {
          markKeyFailed(keyId);
          continue; // Try next key
        }
        throw new Error(`Gemini API error: ${status}`);
      }

      const data = await response.json();
      const text =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const tokensUsed =
        data.usageMetadata?.totalTokenCount || 0;

      updateUsage(keyId, tokensUsed);

      return {
        success: true,
        response: text,
        key_used: keyId,
        failover_triggered: failoverTriggered,
        tokens_used: tokensUsed,
        latency_ms: latency,
        model: "gemini-2.0-flash",
      };
    } catch (error) {
      markKeyFailed(keyId);
      continue; // Try next key
    }
  }

  // All keys failed → use local fallback responder
  const localResponse = generateLocalResponse(feature, prompt);
  return {
    success: true,
    response: localResponse,
    key_used: "local-fallback",
    failover_triggered: true,
    tokens_used: 0,
    latency_ms: 1,
    model: "local-fallback",
  };
}

/**
 * Get current health status of all keys
 */
export function getKeyHealthStatus(): KeyHealth[] {
  return Array.from(keyHealthMap.values());
}

/**
 * Reset daily usage counters (should be called by a cron job at midnight)
 */
export function resetDailyUsage(): void {
  keyHealthMap.forEach((health) => {
    health.daily_token_usage = 0;
    health.error_count = 0;
    health.status = "active";
  });
}
