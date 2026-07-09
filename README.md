# Task Tracker

**Stack:** FastAPI (Python 3.13) · PostgreSQL 16 · Vue 3 + Tailwind CSS v4 · Docker

---

## Features

- Create, update, and delete tasks
- Filter tasks by status (Todo / In Progress / Done) with live counts
- Click any card to open a detail modal with full description, inline edit, and delete
- Fully containerized. One command to run everything

---

## Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- The following host ports must be free:

| Port | Service |
|------|---------|
| **5173** | Frontend (Vue app) |
| **8000** | Backend (FastAPI) |
| **5433** | PostgreSQL (optional direct access) |

If any of those ports are already in use, create a `.env` file at the project root to override them, no other files need to be edited:

```bash
cp .env.example .env
# then edit .env and change whichever port(s) conflict
```

```env
FRONTEND_PORT=3000   # change 5173 → any free port
BACKEND_PORT=9000    # change 8000 → any free port
DB_PORT=5434         # change 5433 → any free port
```

All three services read these values automatically, including CORS headers and the API base URL baked into the frontend build.

### Run

```bash
git clone <repo-url>
cd task-tracker
docker-compose up --build
```

Then open **http://localhost:5173** in your browser.

> The first build takes a few minutes. Docker pulls the base images and compiles the Vue app.

### Stop

```bash
# Stop containers (data is preserved in Docker volume)
docker-compose down

# Stop and remove all data
docker-compose down -v
```

---

## How It Works

```
docker-compose up --build
       │
       ├─ postgres   → PostgreSQL 16, port 5433
       ├─ backend    → FastAPI + SQLAlchemy (waits for postgres to be healthy)
       │                port 8000, auto-creates DB schema on startup
       └─ frontend   → Vue 3 app built with Vite, served via Nginx
                        port 5173, waits for backend to be healthy
```

No `.env` files are required, all environment variables are provided by `docker-compose.yml`.

---

## API Documentation

With the app running, visit **http://localhost:8000/docs** for the interactive Swagger UI.

---

## Project Structure

```
task-tracker/
├── backend/
│   ├── app/
│   │   ├── api/              # Route handlers (tasks.py)
│   │   ├── core/             # Config (settings, CORS) & DB session
│   │   ├── crud/             # SQLAlchemy query functions
│   │   ├── models/           # SQLAlchemy ORM models
│   │   └── schemas/          # Pydantic request/response schemas
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── StatusPills.vue       # Segmented pill status selector
│   │   │   ├── TaskCard.vue          # Fixed-height card with quick status update
│   │   │   ├── TaskDetailModal.vue   # View / edit / delete modal
│   │   │   └── TaskForm.vue          # Create task form
│   │   ├── services/
│   │   │   └── taskService.js        # Axios API client
│   │   └── App.vue                   # Root layout, state, filter tabs
│   ├── Dockerfile                    # Multi-stage: Vite build → Nginx
│   └── nginx.conf
└── docker-compose.yml
```

---

## Local Development (Optional)

If you prefer running the frontend with Vite's hot-reload during development:

**1. Start only the database and backend:**
```bash
docker-compose up postgres backend -d
```

**2. Run the frontend locally:**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173**.

> `VITE_API_BASE_URL` in `.env` defaults to `http://localhost:8000`, no changes needed.

---