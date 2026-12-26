import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const port = Number.parseInt(process.env.PORT ?? "3333", 10);
const host = process.env.HOST ?? "0.0.0.0";
const allowedOrigin = process.env.WEB_ORIGIN ?? "http://localhost:5173";

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "access-control-allow-origin": allowedOrigin,
    "access-control-allow-methods": "GET, OPTIONS",
    "vary": "Origin",
  });
  response.end(JSON.stringify(payload));
}

export function createApiServer() {
  return createServer((request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");

    if (request.method === "OPTIONS") {
      response.writeHead(204, {
        "access-control-allow-origin": allowedOrigin,
        "access-control-allow-methods": "GET, OPTIONS",
        "access-control-allow-headers": "content-type, authorization",
        "vary": "Origin",
      });
      return response.end();
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return sendJson(response, 200, {
        status: "ok",
        service: "nomad-x-api",
        version: "0.1.0",
        timestamp: new Date().toISOString(),
      });
    }

    if (request.method === "GET" && url.pathname === "/api/v1") {
      return sendJson(response, 200, {
        name: "NOMAD X API",
        version: "v1",
        modules: ["workspace", "knowledge", "learning", "maps", "tools"],
      });
    }

    return sendJson(response, 404, { error: "not_found", message: "Route not found" });
  });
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
