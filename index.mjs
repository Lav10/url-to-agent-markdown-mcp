// Minimal MCP (stdio, JSON-RPC 2.0) server that wraps the hosted
// "URL to Agent Markdown" Apify Actor. No dependencies.
// Requires APIFY_TOKEN in the environment; never logs or returns the token.

import { createInterface } from "node:readline";

export const ACTOR_ID = "encouraged_offspring~url-to-agent-markdown";
export const PROTOCOL_VERSION = "2024-11-05";
export const SERVER_INFO = { name: "url-to-agent-markdown", version: "0.1.3" };

export const TOOL = {
  name: "url_to_agent_markdown",
  description:
    "Fetch up to 100 public HTTP(S) web pages per call and return clean Markdown for LLM agents. Each successful page is billed by the Actor (pay-per-event).",
  inputSchema: {
    type: "object",
    properties: {
      urls: {
        type: "array",
        items: { type: "string" },
        minItems: 1,
        maxItems: 100,
        description: "Public HTTP(S) page URLs.",
      },
    },
    required: ["urls"],
    additionalProperties: false,
  },
};

export function validateUrls(urls) {
  if (!Array.isArray(urls) || urls.length < 1 || urls.length > 100) {
    throw new Error("urls must be an array of 1 to 100 strings");
  }
  for (const u of urls) {
    if (typeof u !== "string") throw new Error("each url must be a string");
    let parsed;
    try {
      parsed = new URL(u);
    } catch {
      throw new Error(`invalid URL: ${u}`);
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error(`only http(s) URLs are allowed: ${u}`);
    }
  }
}

// Calls the Actor synchronously and returns its dataset items.
export async function callActor(urls, { token, fetchImpl = fetch } = {}) {
  if (!token) throw new Error("APIFY_TOKEN is not set");
  validateUrls(urls);
  const endpoint = `https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items`;
  const res = await fetchImpl(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ urls }),
  });
  if (!res.ok) {
    throw new Error(`Apify API returned HTTP ${res.status}`);
  }
  return res.json();
}

export async function handleMessage(msg, deps = {}) {
  const { id, method, params } = msg;
  const reply = (result) => ({ jsonrpc: "2.0", id, result });
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

  if (method === "initialize") {
    return reply({
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: SERVER_INFO,
    });
  }
  if (method === "notifications/initialized" || method === "ping") {
    return id === undefined ? null : reply({});
  }
  if (method === "tools/list") {
    return reply({ tools: [TOOL] });
  }
  if (method === "tools/call") {
    if (params?.name !== TOOL.name) return fail(-32602, "unknown tool");
    try {
      const items = await callActor(params.arguments?.urls, {
        token: deps.token ?? process.env.APIFY_TOKEN,
        fetchImpl: deps.fetchImpl,
      });
      return reply({
        content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
        isError: false,
      });
    } catch (err) {
      return reply({
        content: [{ type: "text", text: String(err.message) }],
        isError: true,
      });
    }
  }
  return fail(-32601, `method not found: ${method}`);
}

// stdio transport: one JSON-RPC message per line.
function runStdio() {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }) + "\n",
      );
      return;
    }
    const out = await handleMessage(msg);
    if (out) process.stdout.write(JSON.stringify(out) + "\n");
  });
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` ||
    process.argv[1]?.endsWith("index.mjs")) {
  runStdio();
}

