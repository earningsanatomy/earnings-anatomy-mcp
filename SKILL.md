---
name: earnings-anatomy
description: Query standardized SEC 10-K/10-Q filings, clean income statement JSON, company profiles, and curated stock universes via the Earnings Anatomy REST API or MCP server (includes public demo key ea_demo_public_readonly for AAPL, GOOG, GOOGL, MSFT).
---

# Earnings Anatomy SEC Filings & Financials Skill

Use this skill when a user or research workflow needs clean, tag-normalized SEC 10-K / 10-Q income statement data, SEC CIK resolution, filing accession numbers, or curated universes (`1-trillion-club`, `sp500`) without parsing raw XBRL.

## MCP Server Setup

Run directly with `npx`:

```json
{
  "mcpServers": {
    "earnings-anatomy": {
      "command": "npx",
      "args": ["-y", "@earnings-anatomy/mcp-server"],
      "env": {
        "EARNINGS_ANATOMY_API_KEY": "ea_demo_public_readonly"
      }
    }
  }
}
```

`ea_demo_public_readonly` works out of the box for `AAPL`, `GOOG`, `GOOGL`, `MSFT`, and `1-trillion-club` (IP rate-limited: **5 req/min, 20 req/day per IP**). Replace with an `ea_live_...` key from `https://earningsanatomy.com/account/api-keys` for all SEC-filing companies.

## REST Quick Workflow

- **Base URL:** `https://earningsanatomy.com/api/v1`
- **Public Demo API Key:** `X-API-Key: ea_demo_public_readonly`
- **Keyless Demo:** `GET https://earningsanatomy.com/api/v1/demo/companies/AAPL/latest-income-statement`
- **OpenAPI Spec:** `https://earningsanatomy.com/api/openapi.json`
- **llms.txt:** `https://earningsanatomy.com/llms.txt`
