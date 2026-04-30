from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ─── HCP Schemas ────────────────────────────────────────────────────────────

class HCPCreate(BaseModel):
    name: str
    specialty: Optional[str] = None
    hospital: Optional[str] = None
    region: Optional[str] = None


class HCPOut(BaseModel):
    id: str
    name: str
    specialty: Optional[str] = None
    hospital: Optional[str] = None
    region: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─── Interaction Schemas ─────────────────────────────────────────────────────

class InteractionCreate(BaseModel):
    hcp_id: str
    interaction_type: Optional[str] = "visit"
    product_discussed: Optional[str] = None
    notes: Optional[str] = None
    rep_name: Optional[str] = None
    interaction_date: Optional[str] = None


class InteractionUpdate(BaseModel):
    interaction_type: Optional[str] = None
    product_discussed: Optional[str] = None
    notes: Optional[str] = None
    rep_name: Optional[str] = None
    interaction_date: Optional[str] = None
    ai_summary: Optional[str] = None


class InteractionOut(BaseModel):
    id: str
    hcp_id: str
    interaction_type: Optional[str] = None
    product_discussed: Optional[str] = None
    notes: Optional[str] = None
    ai_summary: Optional[str] = None
    rep_name: Optional[str] = None
    interaction_date: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─── Followup Schemas ────────────────────────────────────────────────────────

class FollowupCreate(BaseModel):
    hcp_id: str
    interaction_id: Optional[str] = None
    due_date: Optional[str] = None
    notes: Optional[str] = None


class FollowupOut(BaseModel):
    id: str
    hcp_id: str
    interaction_id: Optional[str] = None
    due_date: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ─── Chat Schemas ─────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []


class ChatResponse(BaseModel):
    reply: str
    tool_calls: Optional[List[str]] = []
