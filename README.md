# Strikethrough — Full-stack todo

React (Vite) + Tailwind CSS frontend, Node.js + Express API, in-memory data store. The UI shows a **month calendar** with **per-day tasks**, **complete/incomplete** toggles, a **day progress bar**, a **streak** (consecutive days with at least one completed task, ending today), and **quick add** from the date strip. Supports **add**, **update completion**, and **delete**; no database setup required.

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (includes `fetch` in global scope for the API server if needed; this project uses Express 5 and built-in `crypto.randomUUID`).

## Run locally

1. **API** (port `3001`):

   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Web app** (Vite, default `http://localhost:5173`):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The dev server proxies `/api/*` to the API, so open the Vite URL in the browser with both processes running.

## API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/todos` | List all todos (each includes `completed: boolean`) |
| `POST` | `/api/todos` | Body: `{ "text", "date"?: "YYYY-MM-DD", "startTime"?, "endTime"?, "category"?, "priority"? }` — `category` must be one of: `Work`, `Personal`, `Health & Fitness`, `Side Project`, `Learning` (default `Work`). New todos have `completed: false`. Invalid fields return `400`. |
| `PATCH` | `/api/todos/:id` | Body: `{ "completed": true \| false }` — toggles completion. `400` if `completed` is not a boolean. |
| `DELETE` | `/api/todos/:id` | Remove a todo by id |

## Production build (frontend)

```bash
cd frontend
npm run build
npm run preview
```

Point `Vite`’s `preview` (or your static host) at a reverse proxy to the same Express app for `/api`, or set `CORS_ORIGIN` on the server and call the API URL from the client.

## Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | API port |
| `CORS_ORIGIN` | (reflect request origin) | Allowed origin(s) for CORS when hosting separately |

## Tech stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4
- **Backend:** Express 5, CORS
- **Data:** In-memory array (resets on server restart)
