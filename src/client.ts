export const DEFAULT_BASE_URL = "https://earningsanatomy.com/api/v1";
export const PUBLIC_DEMO_API_KEY = "ea_demo_public_readonly";
export const DEMO_TICKERS = new Set(["AAPL", "GOOG", "GOOGL", "MSFT"]);
export const DEMO_LISTS = new Set(["1-trillion-club"]);
export const DEFAULT_TIMEOUT_MS = 15_000;

export function getBaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  return (env.EARNINGS_ANATOMY_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

export function getApiKey(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const raw = env.EARNINGS_ANATOMY_API_KEY?.trim();
  return raw ? raw : undefined;
}

export function resolveEffectiveKey(
  requireDemoFallback = true,
  env: NodeJS.ProcessEnv = process.env
): string {
  const configured = getApiKey(env);
  if (configured) {
    return configured;
  }
  if (requireDemoFallback) {
    return PUBLIC_DEMO_API_KEY;
  }
  throw new Error(
    "EARNINGS_ANATOMY_API_KEY is not set. Set an ea_live_... key from https://earningsanatomy.com/account/api-keys (subscribe at https://earningsanatomy.com/pricing) or use ea_demo_public_readonly for AAPL/GOOG/GOOGL/MSFT samples."
  );
}

export async function apiGet(
  path: string,
  apiKeyOverride?: string,
  fetchFn: typeof fetch = fetch,
  env: NodeJS.ProcessEnv = process.env
): Promise<unknown> {
  const baseUrl = getBaseUrl(env);
  const apiKey = apiKeyOverride ?? getApiKey(env);

  const headers: Record<string, string> = {
    Accept: "application/json",
    "User-Agent": "@earnings-anatomy/mcp-server/0.1.0",
  };

  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }

  const response = await fetchFn(`${baseUrl}${path}`, {
    headers,
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });
  const text = await response.text();
  let payload: unknown;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }

  if (!response.ok) {
    const errObj = (
      payload as { error?: { code?: string; message?: string; pricing_url?: string } }
    )?.error;
    const msg = errObj?.message || `HTTP ${response.status} from ${path}`;
    const code = errObj?.code ? `[${errObj.code}] ` : "";
    const pricing =
      errObj?.pricing_url && !msg.includes(errObj.pricing_url)
        ? ` (Pricing: ${errObj.pricing_url})`
        : "";
    throw new Error(`${code}${msg}${pricing}`);
  }

  return payload;
}

export function asJsonToolResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function asErrorToolResult(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: message,
      },
    ],
  };
}
