"""
Aivoa CRM – AI-First HCP Module
FastAPI Backend Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import hcps, interactions, agent

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Aivoa CRM – HCP Module API",
    description="AI-First CRM for Healthcare Professional interaction management, powered by LangGraph + Groq.",
    version="1.0.0",
)

# CORS – allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(hcps.router)
app.include_router(interactions.router)
app.include_router(agent.router)


@app.get("/")
def root():
    return {
        "status": "ok",
        "message": "Aivoa CRM API is running.",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
