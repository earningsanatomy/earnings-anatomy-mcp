#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  DEMO_LISTS,
  DEMO_TICKERS,
  apiGet,
  asErrorToolResult,
  asJsonToolResult,
  getApiKey,
  resolveEffectiveKey,
} from "./client.js";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

export function createEarningsAnatomyServer(): McpServer {
  const server = new McpServer({
    name: "earnings-anatomy",
    version: "0.1.0",
  });

  server.tool(
    "demo_latest_income_statement",
    "Keyless demo tool (no API key required; IP rate-limited to 5 req/min, 20 req/day): fetch the latest standardized SEC 10-K/10-Q income statement JSON for AAPL, GOOG, GOOGL, or MSFT.",
    {
      ticker: z
        .enum(["AAPL", "GOOG", "GOOGL", "MSFT"])
        .describe("Allowlisted sample ticker symbol (AAPL, GOOG, GOOGL, or MSFT)."),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ ticker }) => {
      try {
        const payload = await apiGet(
          `/demo/companies/${encodeURIComponent(ticker)}/latest-income-statement`
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "resolve_ticker",
    "Resolve a stock ticker symbol (case-insensitive) to its 10-digit SEC CIK identifier. Falls back to the public demo key (ea_demo_public_readonly) for AAPL, GOOG, GOOGL, and MSFT when EARNINGS_ANATOMY_API_KEY is unset.",
    {
      ticker: z.string().min(1).describe("Stock ticker symbol, e.g. AAPL, GOOG, NVDA."),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ ticker }) => {
      try {
        const clean = ticker.trim().toUpperCase();
        const apiKey = getApiKey();
        if (!apiKey && !DEMO_TICKERS.has(clean)) {
          throw new Error(
            `EARNINGS_ANATOMY_API_KEY is required for '${clean}'. Without a paid API key, only sample tickers (AAPL, GOOG, GOOGL, MSFT) are available. Subscribe at https://earningsanatomy.com/pricing.`
          );
        }
        const effectiveKey = resolveEffectiveKey(true);
        const payload = await apiGet(`/tickers/${encodeURIComponent(clean)}`, effectiveKey);
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "get_company",
    "Get standardized SEC company profile metadata (name, tickers, exchanges, SIC, currency, fiscal year start) by SEC CIK. Supports the public demo key for Apple, Alphabet/Google, and Microsoft.",
    {
      cik: z.string().min(1).describe("SEC CIK identifier (zero-padded 0000320193 or bare 320193)."),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ cik }) => {
      try {
        const payload = await apiGet(
          `/companies/${encodeURIComponent(cik.trim())}`,
          resolveEffectiveKey(true)
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "list_company_filings",
    "List SEC filings (10-K, 10-Q) and accession numbers for a company by SEC CIK. Supports the public demo key (max 10 filings) for Apple, Alphabet/Google, and Microsoft.",
    {
      cik: z.string().min(1).describe("SEC CIK identifier."),
      limit: z
        .number()
        .int()
        .min(1)
        .max(100)
        .default(20)
        .describe("Maximum filings to return (1-100)."),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ cik, limit }) => {
      try {
        const payload = await apiGet(
          `/companies/${encodeURIComponent(cik.trim())}/filings?limit=${limit}`,
          resolveEffectiveKey(true)
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "get_income_statement",
    "Fetch a standardized SEC 10-K/10-Q income statement JSON payload by SEC accession number (includes total_revenue, gross_profit, operating_income, net_income, diluted_eps, revenue_units, currency_code, period_in_months).",
    {
      accession_number: z
        .string()
        .min(1)
        .describe("SEC accession number from list_company_filings (e.g. 000165204426000018)."),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ accession_number }) => {
      try {
        const payload = await apiGet(
          `/income-statements/${encodeURIComponent(accession_number.trim())}`,
          resolveEffectiveKey(true)
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "list_company_universes",
    "List curated company universes (e.g. 1-trillion-club, sp500) available in Earnings Anatomy.",
    {
      skip: z.number().int().min(0).default(0),
      limit: z.number().int().min(1).max(100).default(50),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ skip, limit }) => {
      try {
        const payload = await apiGet(
          `/lists?skip=${skip}&limit=${limit}`,
          resolveEffectiveKey(true)
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  server.tool(
    "get_company_universe",
    "Retrieve constituent companies for a curated universe slug (e.g. 1-trillion-club, sp500). Uses the public demo key for 1-trillion-club when EARNINGS_ANATOMY_API_KEY is unset.",
    {
      slug: z.string().min(1).describe("Universe slug, e.g. 1-trillion-club or sp500."),
      skip: z.number().int().min(0).default(0),
      limit: z.number().int().min(1).max(500).default(100),
    },
    READ_ONLY_ANNOTATIONS,
    async ({ slug, skip, limit }) => {
      try {
        const clean = slug.trim().toLowerCase();
        const apiKey = getApiKey();
        if (!apiKey && !DEMO_LISTS.has(clean)) {
          throw new Error(
            `EARNINGS_ANATOMY_API_KEY is required for list '${clean}'. Without a paid API key, only '1-trillion-club' is available. Subscribe at https://earningsanatomy.com/pricing.`
          );
        }
        const effectiveKey = resolveEffectiveKey(true);
        const payload = await apiGet(
          `/lists/${encodeURIComponent(clean)}?skip=${skip}&limit=${limit}`,
          effectiveKey
        );
        return asJsonToolResult(payload);
      } catch (err) {
        return asErrorToolResult(err);
      }
    }
  );

  return server;
}

async function main() {
  const server = createEarningsAnatomyServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

const isEntryPoint =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"));

if (isEntryPoint || process.argv[1]?.endsWith("earnings-anatomy-mcp")) {
  main().catch((err) => {
    console.error("Fatal error in @earnings-anatomy/mcp-server:", err);
    process.exit(1);
  });
}
