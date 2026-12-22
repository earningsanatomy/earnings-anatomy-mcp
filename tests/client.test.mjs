import test from "node:test";
import assert from "node:assert/strict";
import {
  PUBLIC_DEMO_API_KEY,
  apiGet,
  asErrorToolResult,
  asJsonToolResult,
  getApiKey,
  getBaseUrl,
  resolveEffectiveKey,
} from "../dist/client.js";
import { createEarningsAnatomyServer } from "../dist/index.js";

test("getBaseUrl strips trailing slashes and respects env override", () => {
  assert.equal(getBaseUrl({}), "https://earningsanatomy.com/api/v1");
  assert.equal(
    getBaseUrl({ EARNINGS_ANATOMY_BASE_URL: "https://example.com/api/v1///" }),
    "https://example.com/api/v1"
  );
});

test("resolveEffectiveKey falls back to public demo key or throws when strict", () => {
  assert.equal(getApiKey({ EARNINGS_ANATOMY_API_KEY: "   " }), undefined);
  assert.equal(resolveEffectiveKey(true, {}), PUBLIC_DEMO_API_KEY);
  assert.equal(
    resolveEffectiveKey(false, { EARNINGS_ANATOMY_API_KEY: " ea_live_123 " }),
    "ea_live_123"
  );
  assert.throws(
    () => resolveEffectiveKey(false, {}),
    /earningsanatomy\.com\/pricing/
  );
});

test("apiGet sends X-API-Key, Accept, and AbortSignal timeout", async () => {
  let capturedUrl = "";
  let capturedHeaders = {};
  let hasSignal = false;

  const mockFetch = async (url, init) => {
    capturedUrl = String(url);
    capturedHeaders = init.headers;
    hasSignal = init.signal instanceof AbortSignal;
    return new Response(JSON.stringify({ status: "success", data: { cik: "0001652044" } }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const payload = await apiGet("/tickers/GOOG", "ea_live_abc", mockFetch, {});
  assert.equal(capturedUrl, "https://earningsanatomy.com/api/v1/tickers/GOOG");
  assert.equal(capturedHeaders["X-API-Key"], "ea_live_abc");
  assert.equal(capturedHeaders["Accept"], "application/json");
  assert.equal(hasSignal, true);
  assert.equal(payload.data.cik, "0001652044");
});

test("apiGet surfaces structured API errors and pricing_url", async () => {
  const mockFetch = async () =>
    new Response(
      JSON.stringify({
        error: {
          code: "FORBIDDEN",
          message: "Ticker 'TSLA' is not available on the public demo tier.",
          pricing_url: "https://earningsanatomy.com/pricing",
        },
      }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );

  await assert.rejects(
    () => apiGet("/tickers/TSLA", PUBLIC_DEMO_API_KEY, mockFetch, {}),
    /\[FORBIDDEN\] Ticker 'TSLA' is not available.*https:\/\/earningsanatomy\.com\/pricing/
  );
});

test("tool result helpers and createEarningsAnatomyServer instantiate cleanly", () => {
  const ok = asJsonToolResult({ hello: "world" });
  assert.equal(ok.content[0].type, "text");
  assert.match(ok.content[0].text, /"hello": "world"/);

  const err = asErrorToolResult(new Error("boom"));
  assert.equal(err.isError, true);
  assert.equal(err.content[0].text, "boom");

  const server = createEarningsAnatomyServer();
  assert.ok(server);
});
