# NOMAD X

NOMAD X is an independent, modular knowledge and learning platform inspired by the capabilities explored in Project NOMAD. It provides a responsive web client, an Android client, and a shared API.

> This repository is a clean-room application implementation. It does not copy Project NOMAD branding or bundle its server/container stack.

## Project layout

- `apps/web` — responsive React + TypeScript web application.
- `apps/api` — Node.js API service and health endpoint.
- `apps/android` — native Android application (Kotlin / Jetpack Compose).
- `.github/workflows` — automated web/API validation.

## Current foundation

- Accessible, responsive dashboard shell.
- Shared API health contract.
- Environment-based API URL configuration.
- CI checks for the web client and API.
- Android client foundation kept separate from server workloads.

## Requirements

- Node.js 22+
- npm 10+
- Android Studio with a current stable Android SDK to build the Android client.

## Local development

From the repository root:

```bash
npm install
npm run dev
```

The web client runs on Vite's development server. The API can be started separately:

```bash
npm run dev:api
```

Set `VITE_API_BASE_URL` in `apps/web/.env.local` to point the web client at the API (default: `http://localhost:3333`).

## Security principles

- Never commit credentials, API keys, or populated `.env` files.
- Keep administrative and host-level operations behind authenticated server-side APIs.
- Do not expose Docker sockets or privileged host services to browsers or mobile clients.
- Validate uploads and enforce size/type limits before processing.
- Treat offline content as untrusted input and keep user data isolated.

## License

No license has been selected for this independent project yet. Do not assume that the source may be redistributed until a license is added. Any source code later adapted from Project NOMAD must retain the applicable upstream license and notices.
