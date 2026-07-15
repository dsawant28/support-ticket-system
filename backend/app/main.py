"""
Mini Customer Support Ticket System - FastAPI backend entrypoint.

Run locally with:
    uvicorn app.main:app --reload --port 8000

Interactive API docs are then available at http://localhost:8000/docs
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from . import models
from .database import engine
from .routers import tickets, comments

# Create all tables on startup if they don't already exist.
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Mini Customer Support Ticket System",
    description="APIs for creating, viewing, filtering and updating support tickets.",
    version="1.0.0",
)

# Allow the React dev server (Vite, default port 5173) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Return a friendlier, flattened error message for validation failures."""
    errors = exc.errors()
    messages = []
    for err in errors:
        field = ".".join(str(loc) for loc in err.get("loc", []) if loc != "body")
        messages.append(f"{field}: {err.get('msg')}" if field else err.get("msg"))
    return JSONResponse(
        status_code=422,
        content={"detail": "; ".join(messages) or "Invalid request data"},
    )


app.include_router(tickets.router)
app.include_router(comments.router)


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "ok"}