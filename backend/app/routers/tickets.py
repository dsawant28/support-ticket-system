from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status as http_status
from sqlalchemy.orm import Session

from .. import crud, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/tickets", tags=["tickets"])


@router.post(
    "",
    response_model=schemas.TicketOut,
    status_code=http_status.HTTP_201_CREATED,
)
def create_ticket(ticket_in: schemas.TicketCreate, db: Session = Depends(get_db)):
    """Create a new support ticket. Status always defaults to 'Open'."""
    return crud.create_ticket(db, ticket_in)


@router.get("", response_model=schemas.TicketListResponse)
def list_tickets(
    search: Optional[str] = Query(
        None, description="Search by customer name or subject"
    ),
    status: Optional[models.TicketStatus] = Query(None),
    priority: Optional[models.TicketPriority] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """List tickets, with optional search + filter by status/priority."""
    total, items = crud.list_tickets(db, search, status, priority, skip, limit)
    return schemas.TicketListResponse(total=total, items=items)


@router.get("/{ticket_id}", response_model=schemas.TicketDetailOut)
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    """Get full details for a single ticket, including its comments."""
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


@router.patch("/{ticket_id}/status", response_model=schemas.TicketOut)
def update_ticket_status(
    ticket_id: str,
    status_in: schemas.TicketStatusUpdate,
    db: Session = Depends(get_db),
):
    """Update the status of a ticket (Open / In Progress / Resolved / Closed)."""
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return crud.update_ticket_status(db, ticket, status_in.status)