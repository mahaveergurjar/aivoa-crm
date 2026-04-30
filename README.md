# Aivoa CRM – AI-First HCP Intelligence Platform

> A full-stack AI-powered CRM for Healthcare Professional (HCP) interaction management, built for pharmaceutical field representatives.

![Stack](https://img.shields.io/badge/React-Redux-blue) ![FastAPI](https://img.shields.io/badge/FastAPI-Python-green) ![LangGraph](https://img.shields.io/badge/LangGraph-Agent-purple) ![Groq](https://img.shields.io/badge/Groq-llama--3.1--8b--instant-orange)

---

## 🚀 Features

- **Dual Interaction Modes**: Log HCP interactions via a structured form OR a conversational AI chat interface
- **LangGraph AI Agent**: Powered by Groq's `llama-3.1-8b-instant` model with 5 specialized tools
- **Auto-summarization**: AI generates interaction summaries and extracts key entities (HCP, product, sentiment, next steps)
- **Redux State Management**: Centralized, reactive state across all components
- **Dark SaaS UI**: Professional glassmorphism design with Google Inter font
- **Full CRUD**: Create, read, update, and delete interactions and HCP profiles

---

## 🤖 LangGraph Agent – 5 Tools

| Tool | Description |
|------|-------------|
| `log_interaction` | Captures interaction data; uses LLM for auto-summarization and entity extraction (HCP, product, next steps) |
| `edit_interaction` | Allows modification of any logged interaction by ID or HCP name |
| `get_hcp_profile` | Fetches complete HCP profile and full interaction history from the database |
| `summarize_interactions` | Uses `llama-3.1-8b-instant` to generate AI narrative with strategic recommendations |
| `schedule_followup` | Creates a follow-up reminder with date and notes linked to an HCP |

---

## 🏗️ Architecture

```
User (Browser)
      │
      ▼
React + Redux Toolkit (Vite, port 5173)
      │  axios REST requests
      ▼
FastAPI Backend (uvicorn, port 8000)
      │  POST /api/agent/chat
      ▼
LangGraph StateGraph (MessagesState)
      │  agent ──► tools_condition ──► tools ──► agent
      ▼
Groq LLM (llama-3.1-8b-instant)
      │  tool_calls
      ▼
5 Specialized @tool functions
      │  SQLAlchemy ORM
      ▼
SQLite Database (aivoa_crm.db)
```

---

## 📁 Project Structure

```
aivoa-crm/
├── backend/
│   ├── main.py                  # FastAPI app entry point + CORS
│   ├── database.py              # SQLAlchemy engine + session
│   ├── models.py                # ORM models (HCP, Interaction, Followup)
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── agent/
│   │   ├── tools.py             # 5 LangGraph tools with typed parameters
│   │   └── graph.py             # LangGraph MessagesState agent graph
│   ├── routers/
│   │   ├── hcps.py              # HCP CRUD endpoints
│   │   ├── interactions.py      # Interaction CRUD endpoints
│   │   └── agent.py             # AI Agent chat endpoint
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Main app with tab navigation
│   │   ├── index.css            # Full Dark SaaS design system
│   │   ├── store/
│   │   │   ├── index.js         # Redux store
│   │   │   ├── interactionSlice.js
│   │   │   └── chatSlice.js
│   │   ├── api/client.js        # Axios API client
│   │   └── components/
│   │       ├── Header.jsx
│   │       ├── LogInteractionForm.jsx
│   │       ├── ChatInterface.jsx
│   │       ├── InteractionHistory.jsx
│   │       └── HCPProfile.jsx
│   └── package.json
└── README.md
```

---

## ⚙️ Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- A free Groq API key → https://console.groq.com/

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd aivoa-crm
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install --only-binary=:all: pydantic greenlet
pip install -r requirements.txt

# Configure environment
cp .env.example .env
nano .env                       # Add your GROQ_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

Backend available at: **http://localhost:8000**  
API docs (Swagger UI): **http://localhost:8000/docs**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend available at: **http://localhost:5173**

---

## 🔑 Environment Variables

Create `backend/.env` from `backend/.env.example`:

```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=sqlite:///./aivoa_crm.db
```

> Get your free Groq API key at https://console.groq.com/

For PostgreSQL (optional):
```env
DATABASE_URL=postgresql://user:password@localhost:5432/aivoa_crm
```

---

## 💬 Example Agent Conversations

The AI Assistant understands natural language. Try these in the chat:

```
"Log a visit with Dr. Priya Sharma, Cardiologist at Apollo Hospital Delhi,
about Cardify. She was very interested in the trial data and requested 10 samples.
Rep is Rahul Verma. Date is 2024-05-01."

"Get the profile of Dr. Priya Sharma"

"Summarize all my interactions with Dr. Priya"

"Schedule a follow-up with Dr. Priya for 2024-07-01 to discuss pricing"

"Edit the last interaction with Dr. Priya, change notes to: confirmed sample order"
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| State Management | Redux Toolkit |
| HTTP Client | Axios (120s timeout for agent) |
| Backend | FastAPI (Python 3.10+) |
| AI Agent | LangGraph 1.x (MessagesState + tools_condition) |
| LLM | Groq API – `llama-3.1-8b-instant` |
| Database | SQLite (default) / PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Icons | Lucide React |
| Font | Google Inter |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/hcps/` | List all HCPs |
| POST | `/api/hcps/` | Create HCP |
| GET | `/api/hcps/search/{name}` | Search HCPs by name |
| GET | `/api/interactions/` | List all interactions |
| POST | `/api/interactions/` | Create interaction |
| PATCH | `/api/interactions/{id}` | Update interaction |
| DELETE | `/api/interactions/{id}` | Delete interaction |
| POST | `/api/agent/chat` | Chat with AI agent |

Full interactive docs at **http://localhost:8000/docs**

---

## ⚠️ Groq Free Tier Note

The Groq free tier has a limit of **6,000 tokens/minute**. When using the AI chat:
- Wait **15–30 seconds** between messages for best results
- The agent automatically retries on rate limit errors (up to 3×)
- Upgrade to Dev Tier at https://console.groq.com/settings/billing for higher limits

---

## 🎯 Assignment Notes

This project was built for the **Aivoa.ai Full Stack AI Developer** assessment. Key design decisions:

1. **LangGraph** uses `MessagesState` + `tools_condition` for clean, modern agent routing (LangGraph 1.x API)
2. **Groq `llama-3.1-8b-instant`** is used for fast inference across both the agent reasoning and tool-level LLM calls
3. **SQLite** is the default DB for zero-config local development; PostgreSQL supported via `DATABASE_URL`
4. **Redux Toolkit** manages all frontend state with async thunks for API calls
5. **Tool parameters** use typed individual args (not JSON strings) for proper Groq tool-call schema validation
6. All 5 tools built with `@tool` decorator from `langchain_core.tools`

---



Built with ❤️ using AI-assisted development for Aivoa.ai
