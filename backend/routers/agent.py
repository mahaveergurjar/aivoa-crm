from fastapi import APIRouter, HTTPException
from schemas import ChatRequest, ChatResponse
from agent.graph import run_agent

router = APIRouter(prefix="/api/agent", tags=["AI Agent"])


@router.post("/chat", response_model=ChatResponse)
async def chat_with_agent(request: ChatRequest):
    """
    Send a message to the LangGraph AI agent.
    The agent will decide which tools to call based on the message.
    """
    try:
        history = [{"role": m.role, "content": m.content} for m in (request.history or [])]
        result = await run_agent(request.message, history)
        return ChatResponse(
            reply=result["reply"],
            tool_calls=result["tool_calls"],
        )
    except Exception as e:
        # Return error as a proper response (not 500) so CORS headers are included
        return ChatResponse(
            reply=f"Agent error: {str(e)[:200]}. Please check that your GROQ_API_KEY is valid.",
            tool_calls=[],
        )
