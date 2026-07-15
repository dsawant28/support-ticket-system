from fastapi import APIRouter, Depends, HTTPException, status as http_status
from sqlalchemy.orm import Session

from .. import crud, schemas
from ..database import get_db

router = APIRouter(prefix="/api/tickets/{ticket_id}/comments", tags=["comments"])


@router.post(
    "", response_model=schemas.CommentOut, status_code=http_status.HTTP_201_CREATED
)
def add_comment(
    ticket_id: str, comment_in: schemas.CommentCreate, db: Session = Depends(get_db)
):
    """Add an internal comment/note to a ticket."""
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return crud.add_comment(db, ticket, comment_in)


@router.get("", response_model=list[schemas.CommentOut])
def list_comments(ticket_id: str, db: Session = Depends(get_db)):
    """List all internal comments for a ticket, oldest first."""
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return crud.list_comments(db, ticket_id)