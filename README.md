# FinAgent AI — Autonomous Smart Finance Agent

![Status](https://img.shields.io/badge/Status-Live%20%26%20Functional-10B981?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20LangGraph-6366F1?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript%20%7C%20Vite-38BDF8?style=for-the-badge)
![LLM](https://img.shields.io/badge/LLM-Groq%20Llama%203.3%2070B-F59E0B?style=for-the-badge)

**FinAgent AI** is a full-stack, autonomous financial assistant powered by **LangGraph**, **FastAPI**, and **Groq (Llama 3.3 70B)**. It replaces mock data with live multi-tool execution inside a modern Bento-style React dashboard—complete with real-time execution traces, live financial calculations, web search, and a synchronized Notes Vault.

---

## Screenshots

### Main Dashboard
<img width="1915" height="1081" alt="FinAgent AI Dashboard" src="https://github.com/user-attachments/assets/b322cf38-a3de-48a8-a7d4-f43946400b2f" />

### Live LangGraph Execution & Tool Trace
<img width="1910" height="972" alt="Live LangGraph Execution and Tool Trace" src="https://github.com/user-attachments/assets/23222e85-328b-4071-9c21-b4b3b9451e50" />

### Smart Notes Vault & Compound Interest Engine
<img width="1890" height="917" alt="Smart Notes Vault and Compound Interest Engine" src="https://github.com/user-attachments/assets/c53c4c77-8015-47f5-b53d-6d51ea305af9" />

---

## Key Features

- **Live Multi-Tool LangGraph Agent:** Dynamically routes user prompts to the right tool(s) and synthesizes verified responses in real time.
- **6-Tool Orchestration Matrix:**
  - **Tavily Search:** Live web and financial news search.
  - **Wikipedia:** Instant encyclopedia lookups.
  - **Safe Calculator:** AST-based secure mathematical evaluation.
  - **Date & Time:** Real-time UTC and Asia/Karachi (PKT) clock checks.
  - **Compound Interest Engine:** Quant growth projections synced with an interactive frontend widget.
  - **Notes Manager:** Save, retrieve, and manage structured notes directly from chat.
- **Real-Time Execution Trace:** Inspect every tool call, status, and execution latency inside an expandable LangGraph trace accordion.
- **Smart Notes Vault:** Persistent note storage synchronized between the React frontend and the FastAPI backend (`/api/notes`) with `localStorage` fallback.
- **Interactive Compound Interest Engine:** Adjust principal, annual rate, and time horizon sliders for instant visual projections.

---

## Architecture

```text
React + TypeScript (Port 3000)
        │
        ├── POST /api/chat   ──► FastAPI (server.py, Port 8000) ──► LangGraph Agent (agent.py)
        │                                                               ├── Groq (Llama 3.3 70B)
        │                                                               ├── Tavily / Wikipedia
        │                                                               ├── Safe Calculator / Compound Engine
        │                                                               └── Notes Manager
        │
        └── GET  /api/notes  ──► Persistent Notes Storage (notes.json)
```

---

## Setup & Installation

### 1. Clone the repository
```bash
git clone [https://github.com/baidarhussaiin/smart-finance-Agent.git](https://github.com/baidarhussaiin/smart-finance-Agent.git)
cd smart-finance-Agent
```

### 2. Backend Setup (FastAPI + LangGraph)
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirenments.txt
```

Create a `.env` file in the root directory and add your API keys:
```env
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

Run the backend server:
```bash
python server.py
```

### 3. Frontend Setup (React + Vite)
Open a new terminal inside the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```

---

## Usage Example

Try this multi-tool prompt in the chat interface:
> *"Search for the latest news in finance, explain compound interest using Wikipedia, calculate how many days are left until the end of this month, and save a summary to my notes."*

---

## Tech Stack

- **AI & Orchestration:** LangGraph, Groq (Llama 3.3 70B), Tavily Search, Wikipedia API
- **Backend:** Python, FastAPI, Uvicorn
- **Frontend:** React, TypeScript, Vite
