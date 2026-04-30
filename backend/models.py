import uuid
from sqlalchemy import Column, String, Text, DateTime, Date, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


def generate_uuid():
    return str(uuid.uuid4())


class HCP(Base):
    __tablename__ = "hcps"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    specialty = Column(String(255))
    hospital = Column(String(255))
    region = Column(String(255))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    interactions = relationship("Interaction", back_populates="hcp", cascade="all, delete-orphan")
    followups = relationship("Followup", back_populates="hcp", cascade="all, delete-orphan")


class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    hcp_id = Column(String(36), ForeignKey("hcps.id"), nullable=False)
    interaction_type = Column(String(50), default="visit")  # call/visit/email/virtual
    product_discussed = Column(String(255))
    notes = Column(Text)
    ai_summary = Column(Text)
    rep_name = Column(String(255))
    interaction_date = Column(String(20))  # stored as ISO date string for SQLite compat
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    hcp = relationship("HCP", back_populates="interactions")
    followups = relationship("Followup", back_populates="interaction")


class Followup(Base):
    __tablename__ = "followups"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    hcp_id = Column(String(36), ForeignKey("hcps.id"), nullable=False)
    interaction_id = Column(String(36), ForeignKey("interactions.id"), nullable=True)
    due_date = Column(String(20))
    notes = Column(Text)
    status = Column(String(20), default="pending")  # pending/done
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    hcp = relationship("HCP", back_populates="followups")
    interaction = relationship("Interaction", back_populates="followups")
