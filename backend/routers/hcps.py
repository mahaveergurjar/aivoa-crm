from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import HCP, Interaction
from schemas import HCPCreate, HCPOut
import uuid

router = APIRouter(prefix="/api/hcps", tags=["HCPs"])


@router.post("/", response_model=HCPOut)
def create_hcp(hcp: HCPCreate, db: Session = Depends(get_db)):
    existing = db.query(HCP).filter(HCP.name.ilike(f"%{hcp.name}%")).first()
    if existing:
        return existing
    new_hcp = HCP(id=str(uuid.uuid4()), **hcp.model_dump())
    db.add(new_hcp)
    db.commit()
    db.refresh(new_hcp)
    return new_hcp


@router.get("/", response_model=List[HCPOut])
def list_hcps(db: Session = Depends(get_db)):
    return db.query(HCP).order_by(HCP.name).all()


@router.get("/{hcp_id}", response_model=HCPOut)
def get_hcp(hcp_id: str, db: Session = Depends(get_db)):
    hcp = db.query(HCP).filter(HCP.id == hcp_id).first()
    if not hcp:
        raise HTTPException(status_code=404, detail="HCP not found")
    return hcp


@router.get("/search/{name}", response_model=List[HCPOut])
def search_hcp(name: str, db: Session = Depends(get_db)):
    return db.query(HCP).filter(HCP.name.ilike(f"%{name}%")).all()
