# Earnings Anatomy MCP Server

Official Model Context Protocol (MCP) server and `SKILL.md` for the [Earnings Anatomy Developer REST API](https://earningsanatomy.com/docs) — structured, XBRL-normalized SEC `10-K` and `10-Q` income statements, company profiles, and curated universes (`1-trillion-club`, `sp500`).

## Quickstart (Claude Desktop, Cursor, Windsurf, Zed)

Add to your MCP client configuration (works immediately with the public demo key `ea_demo_public_readonly` for `AAPL`, `GOOG`, `GOOGL`, `MSFT`, and `1-trillion-club` — IP rate-limited to **5 req/min, 20 req/day**):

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

For full coverage across all SEC-filing companies, generate a personal `ea_live_...` key at [earningsanatomy.com/account/api-keys](https://earningsanatomy.com/account/api-keys).

## Available Tools

| Tool | Description |
|---|---|
| `demo_latest_income_statement` | Keyless one-shot latest `10-K`/`10-Q` income statement for `AAPL`, `GOOG`, `GOOGL`, or `MSFT` |
| `resolve_ticker` | Map ticker symbol to 10-digit SEC CIK |
| `get_company` | Company profile metadata (SIC, exchanges, tickers, fiscal year start) |
| `list_company_filings` | Filing accession numbers, form types (`10-K`/`10-Q`), and period boundaries |
| `get_income_statement` | Standardized income statement (`total_revenue`, `gross_profit`, `operating_income`, `net_income`, `diluted_eps`, `revenue_units`, `currency_code`, `period_in_months`) |
| `list_company_universes` | List curated universes (`1-trillion-club`, `sp500`) |
| `get_company_universe` | Constituent companies in a curated universe |

## Links

- Developer Docs: https://earningsanatomy.com/docs
- OpenAPI Schema: https://earningsanatomy.com/api/openapi.json
- `llms.txt`: https://earningsanatomy.com/llms.txt
- Python SDK: https://github.com/earningsanatomy/earnings-anatomy-python
