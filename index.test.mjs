import test from "node:test";
import assert from "node:assert/strict";
import { handleMessage, validateUrls, ACTOR_ID } from "./index.mjs";

const fakeOk = (items) => async (url, init) => ({
  ok: true,
  status: 200,
  json: async () => items,
  _url: url,
  _init: init,
});

test("initialize and tools/list advertise one tool", async () => {
  const init = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize" });
  assert.equal(init.result.serverInfo.name, "url-to-agent-markdown");
  const list = await handleMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(list.result.tools.length, 1);
  assert.equal(list.result.tools[0].name, "url_to_agent_markdown");
});

test("tools/call posts to the Actor with a bearer token, not in the URL", async () => {
  let seen;
  const fetchImpl = async (url, init) => {
    seen = { url, init };
    return { ok: true, status: 200, json: async () => [{ url: "https://example.com/", markdown: "# x" }] };
  };
  const out = await handleMessage(
    { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "url_to_agent_markdown", arguments: { urls: ["https://example.com/"] } } },
    { token: "test-token", fetchImpl },
  );
  assert.equal(out.result.isError, false);
  assert.ok(seen.url.includes(ACTOR_ID));
  assert.ok(!seen.url.includes("test-token"));
  assert.equal(seen.init.headers.authorization, "Bearer test-token");
  assert.deepEqual(JSON.parse(seen.init.body), { urls: ["https://example.com/"] });
});

test("rejects non-http URLs and more than 100 URLs before any network call", async () => {
  assert.throws(() => validateUrls(["file:///etc/passwd"]), /only http/);
  assert.throws(() => validateUrls(Array.from({ length: 101 }, (_, i) => `https://e.com/${i}`)), /1 to 100/);
  assert.throws(() => validateUrls([]), /1 to 100/);
});

test("missing token returns a tool error, not a crash", async () => {
  const out = await handleMessage(
    { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "url_to_agent_markdown", arguments: { urls: ["https://example.com/"] } } },
    { token: "", fetchImpl: fakeOk([]) },
  );
  assert.equal(out.result.isError, true);
  assert.match(out.result.content[0].text, /APIFY_TOKEN/);
});

test("unknown method returns JSON-RPC error", async () => {
  const out = await handleMessage({ jsonrpc: "2.0", id: 5, method: "nope" });
  assert.equal(out.error.code, -32601);
});
