# Daymark architecture and implementation notes

## Overview

Daymark is a responsive React task dashboard with an Express REST API. The same app supports a browser-local demo mode and a configured MongoDB mode. The demo can be explored without credentials or an API key; the real API path uses bcrypt, JWT and MongoDB when the operator supplies environment variables.

## Request flow

```text
React UI
  |-- demo mode --> localStorage demo adapter (tasks + demo profile)
  |-- API mode ----> /api/v1 (Bearer JWT)
                       |-- auth routes --> bcrypt + JWT --> MongoDB User
                       |-- task routes --> owner-scoped query --> MongoDB Task
                       |-- AI route ----> deterministic mock provider

Vite serves the React app locally; Vercel serves the built static app and the Express catch-all function.
```

## Data model

`User` contains `name`, normalized unique `email`, `passwordHash` (excluded from normal reads), and timestamps.

`Task` contains an owning `user` reference, title, description, status, priority, category, optional due date, embedded subtasks and timestamps. Compound indexes support owner/status/deadline and owner/recent-task access. Every task read, update and delete includes the authenticated owner in its database filter.

## Authentication and validation

Registration validates input with Zod, hashes passwords with bcrypt (12 rounds) and returns a seven-day HS256 JWT. Protected routes verify issuer-compatible tokens and derive the owner ID from the token. Request bodies are schema-validated before database writes. Auth requests have a rate limit, Helmet headers are enabled, JSON bodies are size-limited, and production CORS can be restricted with `CORS_ORIGIN`.

## AI decision

The assignment allows a clearly documented mock when no API key is available. Daymark uses a small deterministic provider that selects a task checklist based on the title/context. It has no external model key, sends no task text to a third party, returns a provider label and note, and exposes loading/error states in the UI. `mockAssist` is isolated so a real provider can replace it later without changing the form contract.

## Demo and production modes

The default demo mode stores tasks and a profile in the browser's localStorage; it is for review only and is not secure multi-user persistence. API mode requires `MONGODB_URI` and a random `JWT_SECRET` on the server, plus `VITE_DEMO_MODE=false` at build time. Keep secrets in Vercel environment variables and never commit `.env`.

## Deployment

Vercel builds the Vite client to `dist` and maps `api/[...path].js` to the same Express app used by `server/index.js` locally. The API is same-origin at `/api/v1`; MongoDB is a separately managed service. The live demo can run without MongoDB because the frontend defaults to disclosed browser-local demo mode, while the mock AI route is available from the API function.
