"""
Database access functions (CRUD) used by the API routers.

Keeping these separate from the route handlers keeps the HTTP layer
(routers) thin and makes the data-access logic easy to test/reuse.
"""
from typing import Optional

from sqlalchemy import or_
from sqlalchemy.orm import Session

from . import models, schemas


def create_ticket(db: Session, ticket_in: schemas.TicketCreate) -> models.Ticket:
    ticket = models.Ticket(
        customer_name=ticket_in.customer_name.strip(),
        customer_email=ticket_in.customer_email,
        subject=ticket_in.subject.strip(),
        description=ticket_in.description.strip(),
        priority=ticket_in.priority,
        status=models.TicketStatus.OPEN,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def get_ticket(db: Session, ticket_id: str) -> Optional[models.Ticket]:
    return db.query(models.Ticket).filter(models.Ticket.id == ticket_id).first()


def list_tickets(
    db: Session,
    search: Optional[str] = None,
    status: Optional[models.TicketStatus] = None,
    priority: Optional[models.TicketPriority] = None,
    skip: int = 0,
    limit: int = 50,
):
    query = db.query(models.Ticket)

    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            or_(
                models.Ticket.customer_name.ilike(like),
                models.Ticket.subject.ilike(like),
            )
        )

    if status:
        query = query.filter(models.Ticket.status == status)

    if priority:
        query = query.filter(models.Ticket.priority == priority)

    total = query.count()
    items = (
        query.order_by(models.Ticket.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return total, items


def update_ticket_status(
    db: Session, ticket: models.Ticket, new_status: models.TicketStatus
) -> models.Ticket:
    ticket.status = new_status
    db.commit()
    db.refresh(ticket)
    return ticket


def add_comment(
    db: Session, ticket: models.Ticket, comment_in: schemas.CommentCreate
) -> models.TicketComment:
    comment = models.TicketComment(
        ticket_id=ticket.id,
        comment=comment_in.comment.strip(),
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


def list_comments(db: Session, ticket_id: str):
    return (
        db.query(models.TicketComment)
        .filter(models.TicketComment.ticket_id == ticket_id)
        .order_by(models.TicketComment.created_at.asc())
        .all()
    )