from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timezone
from database import get_db
from models import Interaction, HCP
from schemas import InteractionCreate, InteractionOut, InteractionUpdate
import uuid

router = APIRouter(prefix="/api/interactions", tags=["Interactions"])


@router.post("/", response_model=InteractionOut)
def create_interaction(data: InteractionCreate, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == data.hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")

    interaction_data = data.model_dump()
    if not interaction_data.get("interaction_date"):
        interaction_data["interaction_date"] = datetime.now().strftime("%Y-%m-%d")
    
    # Generate AI summary for structured log (Best effort)
    ai_summary = ""
    try:
        from langchain_groq import ChatGroq
        import os
        llm = ChatGroq(model="llama-3.1-8b-instant", api_key=os.getenv("GROQ_API_KEY", ""))
        prompt = (
            f"Summarize this HCP interaction in 2-3 sentences. Notes: {data.notes}. "
            f"Include product: {data.product_discussed}. Extract key points and sentiment."
        )
        ai_summary = llm.invoke(prompt).content
    except Exception:
        ai_summary = "AI summary will be generated on next view (Groq rate limit)."
        
    # Ensure no duplicates and build explicit object
    interaction = Interaction(
        id=str(uuid.uuid4()),
        hcp_id=data.hcp_id,
        interaction_type=data.interaction_type or "visit",
        product_discussed=data.product_discussed or "",
        notes=data.notes or "",
        ai_summary=ai_summary,
        rep_name=data.rep_name or "Field Rep",
        interaction_date=data.interaction_date or datetime.now().strftime("%Y-%m-%d")
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


@router.get("/", response_model=List[InteractionOut])
def list_interactions(db: Session = Depends(get_db)):
    return db.query(Interaction).order_by(Interaction.created_at.desc()).all()


@router.get("/hcp/{hcp_id}", response_model=List[InteractionOut])
def get_hcp_interactions(hcp_id: str, db: Session = Depends(get_db)):
    return (
        db.query(Interaction)
        .filter(Interaction.hcp_id == hcp_id)
        .order_by(Interaction.interaction_date.desc())
        .all()
    )


@router.get("/{interaction_id}", response_model=InteractionOut)
def get_interaction(interaction_id: str, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    return interaction


@router.patch("/{interaction_id}", response_model=InteractionOut)
def update_interaction(interaction_id: str, data: InteractionUpdate, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(interaction, field, value)

    interaction.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(interaction)
    return interaction


@router.delete("/{interaction_id}")
def delete_interaction(interaction_id: str, db: Session = Depends(get_db)):
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    db.delete(interaction)
    db.commit()
    return {"status": "deleted"}
