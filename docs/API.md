# API reference

Base path: `/api/v1`. All JSON request bodies are limited to 128 KB. In API mode, task endpoints require `Authorization: Bearer <token>`.

## Authentication

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Create an account and return a seven-day JWT |
| `POST` | `/auth/login` | No | Verify credentials and return a JWT |
| `GET` | `/auth/me` | Yes | Return the current user's safe profile |

Register body: `{ "name": "Asha Rao", "email": "asha@example.com", "password": "at-least-8-chars" }`.
Login body: `{ "email": "asha@example.com", "password": "at-least-8-chars" }`.

## Tasks

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/tasks` | List the current user's tasks. Supports `q`, `status`, `priority`, `category`, and `sort` query parameters. |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks/:id` | Read one task owned by the signed-in user |
| `PATCH` | `/tasks/:id` | Update provided task fields |
| `DELETE` | `/tasks/:id` | Delete a task owned by the signed-in user |

Task fields: `title` (2-120 characters), `description` (up to 1200), `status` (`todo`, `in_progress`, `done`), `priority` (`low`, `medium`, `high`), `category` (up to 40), `dueDate` (`YYYY-MM-DD` or `null`), and `subtasks` (up to 20 `{ title, completed }` items).

Example response: `{ "tasks": [{ "_id": "...", "title": "Prepare launch plan", "status": "in_progress", "priority": "high", "category": "Work", "subtasks": [] }] }`.

## AI assistant

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/ai/assist` | No | Return a task description and suggested steps from the documented mock provider |

Body: `{ "title": "Prepare product launch", "description": "Optional context", "mode": "breakdown" }`. The response includes `provider: "mock"`, a description, suggested steps and a note that no external AI model was called.

## Errors

Errors use `{ "error": { "code": "...", "message": "..." } }`. Common codes include `INVALID_INPUT`, `UNAUTHORIZED`, `INVALID_TOKEN`, `EMAIL_EXISTS`, `TASK_NOT_FOUND`, `MONGO_NOT_CONFIGURED`, `AUTH_NOT_CONFIGURED`, and `INTERNAL_ERROR`.
