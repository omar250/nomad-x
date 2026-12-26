import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const port = Number.parseInt(process.env.PORT ?? "3333", 10);
const host = process.env.HOST ?? "0.0.0.0";
const allowedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:5173";
const MAX_BODY_BYTES = 1024 * 1024;

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "access-control-allow-origin": allowedOrigin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization",
    "vary": "Origin",
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    let bytes = 0;
    let settled = false;
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      if (settled) return;
      bytes += Buffer.byteLength(chunk);
      if (bytes > MAX_BODY_BYTES) {
        settled = true;
        reject(Object.assign(new Error("Request body is too large"), { statusCode: 413 }));
        return;
      }
      body += chunk;
    });
    request.on("end", () => {
      if (settled) return;
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(Object.assign(new Error("Request body must be valid JSON"), { statusCode: 400 }));
      }
    });
    request.on("error", (error) => {
      if (!settled) reject(error);
    });
  });
}

function normalizeMessages(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 30) return null;
  const messages = [];
  for (const item of value) {
    if (!item || !["system", "user", "assistant"].includes(item.role)) return null;
    if (typeof item.content !== "string" || item.content.trim().length === 0 || item.content.length > 8000) return null;
    messages.push({ role: item.role, content: item.content.trim() });
  }
  return messages.some((item) => item.role === "user") ? messages : null;
}

export function createApiServer(options = {}) {
  const aiBaseUrl = (options.aiBaseUrl ?? process.env.AI_BASE_URL ?? "http://localhost:11434/v1").replace(/\/$/, "");
  const aiModel = options.aiModel ?? process.env.AI_MODEL ?? "llama3.2";
  const aiApiKey = options.aiApiKey ?? process.env.AI_API_KEY ?? "";
  const fetchImpl = options.fetchImpl ?? fetch;

  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");
    const requestOrigin = request.headers.origin;
    if (requestOrigin && requestOrigin !== allowedOrigin) {
      return sendJson(response, 403, { error: "origin_not_allowed", message: "This origin is not allowed" });
    }

    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        "access-control-allow-origin": allowedOrigin,
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "content-type, authorization",
        "vary": "Origin",
      });
      return response.end();
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return sendJson(response, 200, {
        status: "ok",
        service: "nomad-x-api",
        version: "0.2.1",
        timestamp: new Date().toISOString(),
      });
    }

    if (request.method === "GET" && url.pathname === "/api/v1") {
      return sendJson(response, 200, {
        name: "NOMAD X API",
        version: "v1",
        modules: ["workspace", "knowledge", "learning", "maps", "tools", "ai"],
      });
    }

    if (request.method === "GET" && url.pathname === "/api/v1/ai/status") {
      return sendJson(response, 200, {
        provider: "openai-compatible",
        model: aiModel,
        apiKeyConfigured: Boolean(aiApiKey),
        chatEnabled: Boolean(aiBaseUrl && aiModel),
      });
    }

    if (request.method === "POST" && url.pathname === "/api/v1/ai/chat") {
      let body;
      try {
        body = await readJson(request);
      } catch (error) {
        if (!response.headersSent && !response.destroyed) {
          return sendJson(response, error.statusCode ?? 400, {
            error: error.statusCode === 413 ? "payload_too_large" : "invalid_json",
            message: error.message,
          });
        }
        return;
      }

      const messages = normalizeMessages(body.messages);
      if (!messages) {
        return sendJson(response, 400, {
          error: "invalid_messages",
          message: "Send 1–30 messages with a valid role and non-empty content (maximum 8000 characters each).",
        });
      }

      try {
        const upstream = await fetchImpl(`${aiBaseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(aiApiKey ? { authorization: `Bearer ${aiApiKey}` } : {}),
          },
          body: JSON.stringify({ model: aiModel, messages, stream: false }),
          signal: AbortSignal.timeout(45_000),
        });
        const result = await upstream.json().catch(() => ({}));
        if (!upstream.ok) {
          return sendJson(response, 502, {
            error: "ai_provider_error",
            message: result.error?.message ?? `AI provider returned HTTP ${upstream.status}`,
          });
        }
        const answer = result.choices?.[0]?.message?.content;
        if (typeof answer !== "string" || !answer.trim()) {
          return sendJson(response, 502, {
            error: "invalid_ai_response",
            message: "The AI provider returned no message content.",
          });
        }
        return sendJson(response, 200, {
          model: result.model ?? aiModel,
          message: { role: "assistant", content: answer.trim() },
          usage: result.usage ?? null,
        });
      } catch (error) {
        const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
        return sendJson(response, timedOut ? 504 : 502, {
          error: timedOut ? "ai_provider_timeout" : "ai_provider_unavailable",
          message: timedOut ? "The AI provider took too long to respond." : "Could not reach the configured AI provider. Check that it is running and reachable from the API server.",
        });
      }
    }

    return sendJson(response, 404, { error: "not_found", message: "Route not found" });
  });
}

// Vercel Node.js Function entrypoint. The same API server handles all routes.
const vercelApiServer = createApiServer();
export default function handler(request, response) {
  vercelApiServer.emit("request", request, response);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createApiServer();
  server.listen(port, host, () => {
    console.log(`NOMAD X API listening on http://${host}:${port}`);
  });

  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
