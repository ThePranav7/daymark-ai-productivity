# Daymark - AI-powered task and productivity manager

A focused task workspace built for the SyncSaS Technologies Graduate Software Engineer Trainee practical assignment. Daymark turns a crowded task list into a calmer, more actionable day.

**Live demo:** [https://daymark-ai-productivity.vercel.app](https://daymark-ai-productivity.vercel.app)  
**Repository:** https://github.com/ThePranav7/daymark-ai-productivity  
**SyncSaS Technologies:** [GitHub organization](https://github.com/SyncSasTechnologies)

## Features

- Responsive dashboard with task counts, completion progress and due-today view
- Registration and sign-in screens with a quick demo entry
- Create, view, update and delete tasks with status, priority, deadline, category and subtasks
- Search, filter by status/priority/category, and sort by due date or recency
- Task editor with AI-assisted description and step suggestions, loading states and error feedback
- REST API built with Express, with MongoDB models and owner-scoped task access
- Zod request validation, bcrypt password hashing, signed JWT sessions, rate-limited auth routes, Helmet headers and consistent API errors
- Browser-local demo mode so reviewers can explore without sharing credentials

## Technology

React 19, Vite, Express, MongoDB/Mongoose, JWT, bcryptjs, Zod, Lucide icons and Vercel.

## Run locally

1. Install Node.js 20 or later and MongoDB (local MongoDB or an Atlas database).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 characters.
4. Start the React app and API:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173`.

The default `VITE_DEMO_MODE=true` opens the browser-local demo. To exercise MongoDB-backed registration, login and task APIs, set `VITE_DEMO_MODE=false`, restart Vite and use the account form. The server reads `MONGODB_URI` and `JWT_SECRET`; the Vite variable is read at build time.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | API mode | MongoDB connection string |
| `JWT_SECRET` | API mode | Random secret, at least 32 characters |
| `PORT` | No | Local Express port, default `3001` |
| `NODE_ENV` | No | Use `production` for deployed settings |
| `CORS_ORIGIN` | Production API | Comma-separated permitted browser origins; same-origin Vercel requests need no CORS entry |
| `VITE_DEMO_MODE` | No | `true` uses browser-local demo; `false` uses the API |

`.env` is ignored by Git. Use Vercel project environment variables for deployment secrets. Never put live credentials in source control.

## Demo mode

Set `VITE_DEMO_MODE=true` to make the app explorable without a database account, then choose **Enter demo workspace** on the sign-in screen. Demo tasks are saved in that browser's localStorage and can be reset from the profile menu. Do not use demo mode for private or production data. It is a review mode, not multi-user persistence.

## API and database documentation

- [REST API reference](docs/API.md)
- [Architecture and implementation notes](docs/architecture.md)

## Deployment

The Vite app is configured for Vercel with a serverless Express catch-all under `/api`. The client runs in demo mode by default until a MongoDB database is supplied. For persistent accounts and tasks, add `MONGODB_URI` and `JWT_SECRET` to Vercel and set `VITE_DEMO_MODE=false` for Production, then redeploy. Do not use a demo deployment for real user data.

## Architecture in brief

The React client switches between a `localStorage` adapter for public demo use and an API adapter for authenticated MongoDB use. The Express API exposes separate auth, task and AI routes. `User` stores normalized email and a bcrypt hash; `Task` references its owner and embeds small checklist items. All task queries include the authenticated user ID. The AI service is isolated behind `mockAssist`, so an external provider can be added later without changing the task editor contract.

## AI tools and independence disclosure

- **AI tool used during this build:** OpenAI ChatGPT in Codex, for implementation assistance and documentation.
- **External AI API in the app:** None. The in-app assistant is a deterministic, rule-based mock, as the assignment allows when no external key is available.
- **Authorship:** This version was AI-assisted. Review, customize and understand the submitted code, and describe the assistance honestly. Do not claim it was written entirely independently if that is not accurate. The source was created specifically for this assignment and is not copied from the SyncSaS starter template.

## Screenshots / design brief

The app's review mode is the primary UI preview. A concise [architecture and UI brief (PDF)](public/Daymark-Architecture-and-UI-Brief.pdf) is included with the submission deliverables. It contains a dashboard layout concept, responsive behavior, data flow, schema, API route summary and implementation notes.
