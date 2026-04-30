"""
LangGraph Tools – 5 tools for the HCP CRM AI Agent
Uses proper typed parameters (not JSON strings) for LLM compatibility.
"""
import uuid
from datetime import datetime, timezone
from typing import Optional
from langchain_core.tools import tool


def get_db_session():
    """Get a fresh DB session for tool use."""
    from database import SessionLocal
    return SessionLocal()


# ──────────────────────────────────────────────────────────────────────────────
# Tool 1: Log Interaction
# ──────────────────────────────────────────────────────────────────────────────
@tool
def log_interaction(
    hcp_name: str,
    notes: str,
    interaction_type: str = "visit",
    product_discussed: str = "",
    rep_name: str = "Field Rep",
    interaction_date: str = "",
    specialty: str = "",
    hospital: str = "",
    region: str = "",
) -> str:
    """
    Log a new interaction with an HCP (Healthcare Professional).
    Captures interaction data and uses an LLM to auto-generate an AI summary.
    Also performs entity extraction: HCP details, product discussed, next steps.

    Args:
        hcp_name: Full name of the HCP (e.g. 'Dr. Priya Sharma')
        notes: Detailed notes about the interaction
        interaction_type: Type of interaction - 'call', 'visit', 'email', or 'virtual'
        product_discussed: Name of the pharmaceutical product discussed
        rep_name: Name of the field representative
        interaction_date: Date of interaction in YYYY-MM-DD format
        specialty: HCP's medical specialty (e.g. 'Cardiologist')
        hospital: Name of the hospital or clinic
        region: Geographic region

    Returns:
        Confirmation message with interaction ID and AI summary
    """
    from models import HCP, Interaction
    from langchain_groq import ChatGroq
    import os

    db = get_db_session()
    try:
        # Find or create HCP
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            hcp = HCP(
                id=str(uuid.uuid4()),
                name=hcp_name,
                specialty=specialty or None,
                hospital=hospital or None,
                region=region or None,
            )
            db.add(hcp)
            db.flush()

        # Generate AI summary (best-effort — skip gracefully on rate limit)
        ai_summary = ""
        try:
            llm = ChatGroq(
                model="llama-3.1-8b-instant",
                api_key=os.getenv("GROQ_API_KEY", ""),
            )
            prompt = (
                f"You are a pharmaceutical CRM assistant. Summarize this HCP interaction in 2-3 sentences.\n\n"
                f"HCP: {hcp_name} ({specialty or 'specialist'})\n"
                f"Product: {product_discussed}\n"
                f"Notes: {notes}\n\n"
                f"Extract: key concerns, next steps, sentiment (positive/neutral/negative)."
            )
            ai_summary = llm.invoke(prompt).content
        except Exception:
            ai_summary = f"AI summary will be generated on next view (Groq rate limit reached)."

        interaction = Interaction(
            id=str(uuid.uuid4()),
            hcp_id=hcp.id,
            interaction_type=interaction_type or "visit",
            product_discussed=product_discussed or "",
            notes=notes,
            ai_summary=ai_summary,
            rep_name=rep_name or "Field Rep",
            interaction_date=interaction_date or datetime.now().strftime("%Y-%m-%d"),
        )
        db.add(interaction)
        db.commit()

        return (
            f"✅ Interaction logged successfully!\n"
            f"- HCP: {hcp_name}\n"
            f"- Interaction ID: {interaction.id[:8]}...\n"
            f"- Product: {product_discussed}\n"
            f"- AI Summary: {ai_summary[:200]}..."
        )
    except Exception as e:
        db.rollback()
        return f"❌ Error logging interaction: {str(e)}"
    finally:
        db.close()


# ──────────────────────────────────────────────────────────────────────────────
# Tool 2: Edit Interaction
# ──────────────────────────────────────────────────────────────────────────────
@tool
def edit_interaction(
    hcp_name: str = "",
    interaction_id: str = "",
    notes: str = "",
    product_discussed: str = "",
    interaction_type: str = "",
    rep_name: str = "",
    interaction_date: str = "",
) -> str:
    """
    Edit an existing logged interaction.
    Can find an interaction by its ID or by HCP name (edits the most recent one).

    Args:
        hcp_name: Name of the HCP to find the most recent interaction (if no ID)
        interaction_id: Specific interaction ID to edit
        notes: Updated notes text
        product_discussed: Updated product name
        interaction_type: Updated interaction type
        rep_name: Updated representative name
        interaction_date: Updated date in YYYY-MM-DD format

    Returns:
        Confirmation of what was updated
    """
    from models import Interaction, HCP

    db = get_db_session()
    try:
        interaction = None

        if interaction_id:
            interaction = db.query(Interaction).filter(
                Interaction.id == interaction_id
            ).first()

        if not interaction and hcp_name:
            hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
            if hcp:
                interaction = (
                    db.query(Interaction)
                    .filter(Interaction.hcp_id == hcp.id)
                    .order_by(Interaction.created_at.desc())
                    .first()
                )

        if not interaction:
            return "❌ No interaction found. Please provide a valid HCP name or interaction ID."

        updated = []
        if notes:
            interaction.notes = notes
            updated.append("notes")
        if product_discussed:
            interaction.product_discussed = product_discussed
            updated.append("product")
        if interaction_type:
            interaction.interaction_type = interaction_type
            updated.append("type")
        if rep_name:
            interaction.rep_name = rep_name
            updated.append("rep name")
        if interaction_date:
            interaction.interaction_date = interaction_date
            updated.append("date")

        interaction.updated_at = datetime.now(timezone.utc)
        db.commit()

        return (
            f"✅ Interaction updated successfully!\n"
            f"- Updated fields: {', '.join(updated) if updated else 'none'}\n"
            f"- Interaction ID: {interaction.id[:8]}..."
        )
    except Exception as e:
        db.rollback()
        return f"❌ Error editing interaction: {str(e)}"
    finally:
        db.close()


# ──────────────────────────────────────────────────────────────────────────────
# Tool 3: Get HCP Profile
# ──────────────────────────────────────────────────────────────────────────────
@tool
def get_hcp_profile(hcp_name: str) -> str:
    """
    Retrieve the complete profile and interaction history of an HCP.
    Returns HCP details (specialty, hospital, region) and all logged interactions.

    Args:
        hcp_name: Full or partial name of the HCP to look up

    Returns:
        Structured profile summary with interaction history
    """
    from models import HCP, Interaction

    db = get_db_session()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            return f"❌ No HCP found with name '{hcp_name}'. Have you logged an interaction with them yet?"

        interactions = (
            db.query(Interaction)
            .filter(Interaction.hcp_id == hcp.id)
            .order_by(Interaction.interaction_date.desc())
            .all()
        )

        history = "\n".join([
            f"  • [{i.interaction_date}] {i.interaction_type.upper()} – {i.product_discussed} (Rep: {i.rep_name})"
            for i in interactions[:5]
        ]) or "  No interactions yet."

        return (
            f"👤 HCP Profile: {hcp.name}\n"
            f"- Specialty: {hcp.specialty or 'N/A'}\n"
            f"- Hospital: {hcp.hospital or 'N/A'}\n"
            f"- Region: {hcp.region or 'N/A'}\n"
            f"- Total Interactions: {len(interactions)}\n\n"
            f"Recent Interactions:\n{history}"
        )
    except Exception as e:
        return f"❌ Error retrieving profile: {str(e)}"
    finally:
        db.close()


# ──────────────────────────────────────────────────────────────────────────────
# Tool 4: Summarize Interactions
# ──────────────────────────────────────────────────────────────────────────────
@tool
def summarize_interactions(hcp_name: str) -> str:
    """
    Generate an AI-powered narrative summary of all past interactions with an HCP.
    Analyzes patterns, product receptivity, objections, and provides strategic
    recommendations for the field rep's next visit.

    Args:
        hcp_name: Name of the HCP to summarize interactions for

    Returns:
        AI narrative with relationship summary, sentiment trend, and recommendations
    """
    from models import HCP, Interaction
    from langchain_groq import ChatGroq
    import os

    db = get_db_session()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            return f"❌ No HCP found with name '{hcp_name}'."

        interactions = db.query(Interaction).filter(Interaction.hcp_id == hcp.id).all()
        if not interactions:
            return f"No interactions found for {hcp.name} yet. Log some interactions first!"

        text = "\n\n".join([
            f"Date: {i.interaction_date} | Type: {i.interaction_type} | Product: {i.product_discussed}\nNotes: {i.notes}"
            for i in interactions
        ])

        llm = ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=os.getenv("GROQ_API_KEY", ""),
        )
        prompt = (
            f"You are a pharmaceutical sales AI. Analyze these interactions with {hcp.name} "
            f"({hcp.specialty or 'specialist'} at {hcp.hospital or 'hospital'}).\n\n"
            f"INTERACTIONS:\n{text}\n\n"
            f"Provide:\n"
            f"1. Overall relationship summary (2-3 sentences)\n"
            f"2. Product receptivity analysis\n"
            f"3. Sentiment trend (improving/stable/declining)\n"
            f"4. Recommended next steps for the rep\n"
        )

        summary = llm.invoke(prompt).content
        return f"🧠 AI Summary for {hcp.name}:\n\n{summary}"
    except Exception as e:
        return f"❌ Error generating summary: {str(e)}"
    finally:
        db.close()


# ──────────────────────────────────────────────────────────────────────────────
# Tool 5: Schedule Follow-Up
# ──────────────────────────────────────────────────────────────────────────────
@tool
def schedule_followup(
    hcp_name: str,
    due_date: str = "",
    notes: str = "",
) -> str:
    """
    Schedule a follow-up task or reminder with an HCP.
    Creates a follow-up record linked to the HCP in the CRM.

    Args:
        hcp_name: Name of the HCP for the follow-up (e.g. 'Dr. Priya Sharma')
        due_date: Date for the follow-up in YYYY-MM-DD format (e.g. '2024-06-15'). Optional - defaults to today.
        notes: What to discuss or follow up on during the follow-up meeting

    Returns:
        Confirmation of the scheduled follow-up with all details
    """
    from models import HCP, Followup

    if not due_date:
        due_date = datetime.now().strftime("%Y-%m-%d")

    db = get_db_session()
    try:
        hcp = db.query(HCP).filter(HCP.name.ilike(f"%{hcp_name}%")).first()
        if not hcp:
            # Auto-create HCP if not found
            hcp = HCP(id=str(uuid.uuid4()), name=hcp_name)
            db.add(hcp)
            db.flush()

        followup = Followup(
            id=str(uuid.uuid4()),
            hcp_id=hcp.id,
            due_date=due_date,
            notes=notes,
            status="pending",
        )
        db.add(followup)
        db.commit()

        return (
            f"📅 Follow-up scheduled!\n"
            f"- HCP: {hcp.name}\n"
            f"- Due Date: {due_date}\n"
            f"- Notes: {notes}\n"
            f"- Status: Pending"
        )
    except Exception as e:
        db.rollback()
        return f"❌ Error scheduling follow-up: {str(e)}"
    finally:
        db.close()


# Export all tools
ALL_TOOLS = [
    log_interaction,
    edit_interaction,
    get_hcp_profile,
    summarize_interactions,
    schedule_followup,
]
