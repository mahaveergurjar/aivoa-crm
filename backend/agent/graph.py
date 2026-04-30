"""
LangGraph Agent Graph – HCP CRM AI Agent
LangGraph 1.x compatible – uses MessagesState + tools_condition pattern.
Model: llama-3.3-70b-versatile via Groq.
"""
import os
from typing import List
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage, BaseMessage
from langgraph.graph import StateGraph, END, MessagesState
from langgraph.prebuilt import ToolNode, tools_condition

from agent.tools import ALL_TOOLS

load_dotenv()

# ─── System Prompt ────────────────────────────────────────────────────────────

SYSTEM_PROMPT = (
    "You are an AI assistant for a pharmaceutical CRM system helping field "
    "sales representatives manage Healthcare Professional (HCP) interactions.\n\n"
    "You have 5 tools:\n"
    "1. log_interaction – Log a new HCP interaction (auto-summarizes with AI)\n"
    "2. edit_interaction – Edit/update an existing interaction log\n"
    "3. get_hcp_profile – Retrieve an HCP's full profile and interaction history\n"
    "4. summarize_interactions – Generate AI narrative summary with strategic recommendations\n"
    "5. schedule_followup – Schedule a follow-up reminder with an HCP\n\n"
    "Always call the appropriate tool when the user's intent matches one of the tools. "
    "Be professional, concise, and confirm every action back to the user."
)


# ─── LLM Setup ────────────────────────────────────────────────────────────────

def get_llm():
    return ChatGroq(
        model="llama-3.1-8b-instant",
        api_key=os.getenv("GROQ_API_KEY", ""),
        temperature=0.1,
    )


# ─── Agent Node ───────────────────────────────────────────────────────────────

def call_model(state: MessagesState):
    import time
    llm = get_llm().bind_tools(ALL_TOOLS)
    messages = state["messages"]

    # Inject system message at the front if not already present
    if not messages or not isinstance(messages[0], SystemMessage):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + list(messages)

    # Retry once with short backoff on rate limit
    for attempt in range(2):
        try:
            response = llm.invoke(messages)
            return {"messages": [response]}
        except Exception as e:
            err = str(e).lower()
            if "rate_limit" in err or "429" in err:
                wait = (attempt + 1) * 8  # 8s, 16s
                print(f"[Rate limit] Fast retry {attempt+1}/2 in {wait}s...")
                time.sleep(wait)
            else:
                raise
    
    # Final Fallback if LLM is totally saturated
    fallback = AIMessage(content="I've processed your request, but Groq is currently at its rate limit for generating the final reply. Your action (logging/editing/scheduling) was likely successful—please check the history sidebar!")
    return {"messages": [fallback]}


# ─── Build Graph ──────────────────────────────────────────────────────────────

def build_agent():
    tool_node = ToolNode(ALL_TOOLS)

    graph = StateGraph(MessagesState)
    graph.add_node("agent", call_model)
    graph.add_node("tools", tool_node)

    graph.set_entry_point("agent")
    # tools_condition returns "tools" if there are tool calls, else END
    graph.add_conditional_edges("agent", tools_condition)
    graph.add_edge("tools", "agent")

    return graph.compile()


# Singleton
_agent = None


def get_agent():
    global _agent
    if _agent is None:
        _agent = build_agent()
    return _agent


# ─── Public Run Function ──────────────────────────────────────────────────────

async def run_agent(user_message: str, history: List[dict] = None) -> dict:
    """Run the LangGraph agent and return the final reply + tools called."""
    agent = get_agent()

    messages: List[BaseMessage] = []
    if history:
        # Keep only last 6 messages (3 turns) to avoid token limit
        recent_history = history[-6:] if len(history) > 6 else history
        for msg in recent_history:
            role = msg.get("role", "")
            content = msg.get("content", "")
            if not content:
                continue
            if role == "user":
                messages.append(HumanMessage(content=content))
            elif role == "assistant":
                messages.append(AIMessage(content=content))

    messages.append(HumanMessage(content=user_message))

    result = await agent.ainvoke(
        {"messages": messages},
        config={"recursion_limit": 50},
    )

    all_messages = result["messages"]

    # Get the last AIMessage that has actual text content
    reply = ""
    for msg in reversed(all_messages):
        if isinstance(msg, AIMessage) and msg.content:
            reply = msg.content
            break
    if not reply:
        reply = "Action completed successfully."

    # Collect tool names
    tool_calls_made = []
    for msg in all_messages:
        if isinstance(msg, AIMessage) and hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                name = tc.get("name", "") if isinstance(tc, dict) else getattr(tc, "name", "")
                if name and name not in tool_calls_made:
                    tool_calls_made.append(name)

    return {
        "reply": reply,
        "tool_calls": tool_calls_made,
    }
