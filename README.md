# NOMAD X

NOMAD X is an independent, modular knowledge and learning platform inspired by the capabilities explored in Project NOMAD. It provides a responsive web client, an Android client, and a shared API.

> This repository is a clean-room application implementation. It does not copy Project NOMAD branding or bundle its server/container stack.

## Project layout

- `apps/web` — responsive React + TypeScript application with the AI workspace.
- `apps/api` — Node.js API, health checks, provider status and OpenAI-compatible chat proxy.
- `apps/android` — native Android application (Kotlin / Jetpack Compose).
- `.github/workflows` — automated web/API validation and Android APK builds.

## Working features

- Responsive web dashboard and native Android dashboard.
- API health and module discovery endpoints.
- AI chat endpoint compatible with Ollama and other OpenAI-compatible providers.
- Server-side provider credentials; API keys are not sent to the browser.
- Request validation, a 1 MB JSON body limit, upstream timeout handling and origin allow-listing.
- GitHub Actions builds a debug APK and stores it as a workflow artifact.

## Configure the AI provider

The API defaults to a local Ollama-compatible endpoint:

- Base URL: `http://localhost:11434/v1`
- Model: `llama3.2`
- API key: optional for local Ollama

Copy `apps/api/.env.example` to your deployment's environment settings and configure:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `3333`) |
| `HOST` | Bind address (default `0.0.0.0`) |
| `WEB_ORIGIN` | Exact web app origin allowed by CORS |
| `AI_BASE_URL` | OpenAI-compatible API base URL |
| `AI_MODEL` | Model name sent to the provider |
| `AI_API_KEY` | Optional provider key; keep it server-side |

The chat endpoint is `POST /api/v1/ai/chat` with a JSON body containing a `messages` array. Provider status is available at `GET /api/v1/ai/status`.

## Requirements and local development

- Node.js 22+
- npm 10+
- Android Studio with a current stable Android SDK to build Android locally.

From the repository root:

```bash
npm install
npm run dev
```

The web client runs on Vite's development server. Start the API separately:

```bash
npm run dev:api
```

Set `VITE_API_BASE_URL` in `apps/web/.env.local` to point the web client at the API (default: `http://localhost:3333`). For a deployed web client, set `WEB_ORIGIN` to its exact HTTPS origin and set `VITE_API_BASE_URL` to the API's HTTPS URL.

## Important deployment security note

This foundation does not yet include user accounts, session authentication, persistent chat history or per-user quotas. CORS is not authentication. Keep the API private or behind an authenticated gateway; do not expose an unprotected AI endpoint to the public internet, especially when using a paid provider key.

## Security principles

- Never commit credentials, API keys, or populated `.env` files.
- Keep administrative and host-level operations behind authenticated server-side APIs.
- Do not expose Docker sockets or privileged host services to browsers or mobile clients.
- Validate uploads and enforce size/type limits before processing.
- Treat offline content as untrusted input and keep user data isolated.

## License

No license has been selected for this independent project yet. Do not assume that the source may be redistributed until a license is added. Any source code later adapted from Project NOMAD must retain the applicable upstream license and notices.
