import { createApiServer } from "../src/server.mjs";

// Vercel Node.js Function adapter. Reuse the HTTP server between warm invocations.
const apiServer = createApiServer();

export default function handler(request, response) {
  apiServer.emit("request", request, response);
}
