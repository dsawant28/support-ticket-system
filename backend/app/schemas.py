"""
Pydantic schemas used for request validation and response serialization.
"""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr, Field, ConfigDict

from .models import TicketStatus, TicketPriority


# ---------- Comments ----------

class CommentCreate(BaseModel):
    comment: str = Field(..., min_length=1, max_length=2000)


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ticket_id: str
    comment: str
    created_at: datetime


# ---------- Tickets ----------

class TicketCreate(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=200)
    customer_email: EmailStr
    subject: str = Field(..., min_length=1, max_length=300)
    description: str = Field(..., min_length=1, max_length=5000)
    priority: TicketPriority = TicketPriority.MEDIUM


class TicketStatusUpdate(BaseModel):
    status: TicketStatus


class TicketOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    customer_name: str
    customer_email: str
    subject: str
    description: str
    status: TicketStatus
    priority: TicketPriority
    created_at: datetime
    updated_at: datetime


class TicketDetailOut(TicketOut):
    comments: List[CommentOut] = []


class TicketListResponse(BaseModel):
    total: int
    items: List[TicketOut]


class ErrorResponse(BaseModel):
    detail: str