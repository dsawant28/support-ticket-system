# Mini Customer Support Ticket System

A simple support ticket system for agents to create, view, filter, and update
customer support tickets, with internal comments/notes per ticket.

**Stack:** React (Vite) · FastAPI · SQLite

---

## Project structure

```
support-ticket-system/
├── backend/     # FastAPI + SQLite API
└── frontend/    # React (Vite) app
```

---

## Prerequisites

- Python 3.11 or 3.12 (3.13+ may fail to install some dependencies on Windows — see note below)
- Node.js 18+
- npm (comes with Node)

---

## 1. Backend setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- Windows: `venv\Scripts\activate`
- Mac/Linux: `source venv/bin/activate`

Install dependencies and run:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The API will be running at **http://localhost:8000**
Interactive API docs (Swagger UI): **http://localhost:8000/docs**

> **Windows note:** if `pip install` fails while building `pydantic-core` with a
> Rust/`link.exe` error, your Python version is too new for prebuilt wheels.
> Install Python 3.12, recreate the venv with `py -3.12 -m venv venv`, and
> reinstall.

---

## 2. Frontend setup

Open a **second terminal** (keep the backend running in the first):

```bash
cd frontend
npm install
npm run dev
```

The app will be running at **http://localhost:5173** — open that in your browser.

---

## Database

No manual setup needed. SQLite auto-creates `backend/tickets.db` on first run,
with two tables:

- `tickets` — one row per support ticket
- `ticket_comments` — internal notes, linked to `tickets` via `ticket_id`
  (foreign key, cascade delete)

To reset all data: stop the backend and delete `backend/tickets.db`. It will
be recreated empty on the next run.

To inspect the data directly, use the `sqlite3` CLI or a VS Code SQLite
extension against `backend/tickets.db`.

---

## Features

- **Ticket list** — search by customer name/subject, filter by status and
  priority
- **Create ticket** — customer name, email, subject, description (all
  required), priority (Low/Medium/High); status defaults to `Open`
- **Ticket detail** — view full ticket info, update status
  (Open → In Progress → Resolved → Closed), add and view internal comments

---

## API endpoints

| Method | Endpoint                          | Description                     |
|--------|------------------------------------|----------------------------------|
| POST   | `/api/tickets`                     | Create a ticket                  |
| GET    | `/api/tickets`                     | List tickets (search/filter)     |
| GET    | `/api/tickets/{id}`                | Get ticket details + comments    |
| PATCH  | `/api/tickets/{id}/status`         | Update ticket status             |
| POST   | `/api/tickets/{id}/comments`       | Add an internal comment          |
| GET    | `/api/tickets/{id}/comments`       | List comments for a ticket       |
| GET    | `/api/health`                      | Health check                     |

Full interactive docs at `/docs` once the backend is running.

---

## Assumptions

- Ticket IDs are UUIDs, not auto-increment integers (safer to expose in URLs).
- No authentication — out of scope; all agents share one view.
- Search matches customer name or subject only (not description).
- Comments are internal-only; there's no customer-facing reply feature.
- No delete endpoints for tickets/comments (not required by spec).
- CORS is restricted to `localhost:5173` (Vite's default dev port).