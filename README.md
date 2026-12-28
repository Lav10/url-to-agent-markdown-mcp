# URL to Agent Markdown MCP

[![Listed in ToolIndex](https://toolindex.org/badges/toolindex.svg)](https://toolindex.org/)
[![Listed on AllMCPs](https://allmcps.com/api/badge/url-to-agent-markdown?style=directory)](https://allmcps.com/mcp/url-to-agent-markdown?verify=33b2185e-8b2f-488f-9707-e8598cd4f30f)

Convert 1–10 public HTTP(S) pages to Markdown through the [Apify URL to Agent Markdown Actor](https://apify.com/encouraged_offspring/url-to-agent-markdown). Use it from Claude Desktop, Claude Code, Cursor, or another stdio-compatible MCP client.

## Requirements

- Node.js 18 or later
- An Apify account and API token with access to the Actor

## Configure

Add this server to your MCP client. Replace `<your Apify token>` with a token from your Apify Console. Keep the token in your client’s environment configuration; do not paste it into prompts or share it.

```json
{
  "mcpServers": {
    "url-to-agent-markdown": {
      "command": "npx",
      "args": ["-y", "url-to-agent-markdown-mcp"],
      "env": {
        "APIFY_TOKEN": "<your Apify token>"
      }
    }
  }
}
```

## Tool

`url_to_agent_markdown` accepts a `urls` array with 1–10 public HTTP(S) URLs and returns the Actor’s dataset items as JSON text. Each item includes the page URL, Markdown, title and available metadata. The Actor does not sign in to sites, bypass challenges, or render JavaScript-only content.

Example request:

```json
{
  "urls": [
    "https://docs.apify.com/actors",
    "https://www.iana.org/domains/example"
  ]
}
```

## Billing

The current page event prices are `$0.30` per 1,000 successful pages on Free, `$0.27` on Starter, `$0.24` on Scale, and `$0.21` on Business. A regular Actor run also has a `$0.00005` Actor Start event. The Free plan includes `$5` of monthly usage credit (about 16,666 page events before start fees). Failed page events are not charged. Pricing and plan allowances can change; check the [live Store pricing](https://apify.com/encouraged_offspring/url-to-agent-markdown/pricing) before use. Set an appropriate maximum run charge in Apify before sending a batch.

This MCP wrapper has no separate fee. Your Apify account is used to call the Actor.

## Limits

- Public HTTP(S) pages only
- Maximum 10 pages per call
- No login, paywall, CAPTCHA or bot-protection bypass
- No JavaScript rendering

## Links

- [Apify Actor](https://apify.com/encouraged_offspring/url-to-agent-markdown)
- [Source repository](https://github.com/Lav10/url-to-agent-markdown-mcp)
- [Official MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.Lav10%2Furl-to-agent-markdown-mcp)
- [AllMCPs listing (pending review)](https://allmcps.com/mcp/url-to-agent-markdown?verify=33b2185e-8b2f-488f-9707-e8598cd4f30f)
