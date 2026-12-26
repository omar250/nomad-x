import test from "node:test";
import assert from "node:assert/strict";
import { createApiServer } from "../src/server.mjs";

async function withServer(context, options = {}) {
  const server = createApiServer(options);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  context.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  return `http://127.0.0.1:${address.port}`;
}

test("health endpoint returns service status", async (context) => {
  const base = await withServer(context);
  const response = await fetch(`${base}/health`);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "nomad-x-api");
  assert.equal(body.version, "0.2.1");
});

test("API index lists supported modules", async (context) => {
  const base = await withServer(context);
  const response = await fetch(`${base}/api/v1`);
  assert.equal(response.status, 200);
  assert.ok((await response.json()).modules.includes("ai"));
});

test("unknown routes return a JSON 404", async (context) => {
  const base = await withServer(context);
  const response = await fetch(`${base}/missing`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error, "not_found");
});

test("AI status never exposes the API key or internal endpoint", async (context) => {
  const base = await withServer(context, {
    aiApiKey: "secret-test-key",
    aiModel: "test-model",
    aiBaseUrl: "http://private-host:11434/v1",
  });
  const response = await fetch(`${base}/api/v1/ai/status`);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.model, "test-model");
  assert.equal(body.apiKeyConfigured, true);
  assert.equal(JSON.stringify(body).includes("secret-test-key"), false);
  assert.equal(JSON.stringify(body).includes("private-host"), false);
});

test("AI chat forwards valid messages to an OpenAI-compatible provider", async (context) => {
  let forwarded;
  const base = await withServer(context, {
    aiBaseUrl: "http://ai.test/v1",
    aiModel: "test-model",
    aiApiKey: "server-secret",
    fetchImpl: async (url, init) => {
      forwarded = { url, init };
      return new Response(JSON.stringify({
        model: "test-model",
        choices: [{ message: { role: "assistant", content: "Hello from NOMAD X" } }],
        usage: { total_tokens: 12 },
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  const response = await fetch(`${base}/api/v1/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Hello" }] }),
  });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.message.content, "Hello from NOMAD X");
  assert.equal(forwarded.url, "http://ai.test/v1/chat/completions");
  assert.equal(forwarded.init.headers.authorization, "Bearer server-secret");
});

test("AI chat rejects malformed messages before contacting the provider", async (context) => {
  let called = false;
  const base = await withServer(context, {
    fetchImpl: async () => { called = true; return new Response("{}"); },
  });
  const response = await fetch(`${base}/api/v1/ai/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "root", content: "bad" }] }),
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "invalid_messages");
  assert.equal(called, false);
});

test("requests from an unapproved browser origin are rejected", async (context) => {
  const base = await withServer(context);
  const response = await fetch(`${base}/health`, { headers: { origin: "https://malicious.example" } });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error, "origin_not_allowed");
});
