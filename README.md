# FinAgent AI — Autonomous Smart Finance Agent

!<img width="1915" height="1081" alt="d95efc7b-6607-4f80-8aa4-5bb1da5fbe31" src="https://github.com/user-attachments/assets/1b0a3656-dbd4-4e58-a4f8-22f93851cfbb" />

![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20LangGraph-6366F1?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript%20%7C%20Vite-38BDF8?style=for-the-badge)
![LLM](https://img.shields.io/badge/LLM-Groq%20Llama%203.3%2070B-F59E0B?style=for-the-badge)

**FinAgent AI** is a full-stack, autonomous financial assistant powered by **LangGraph**, **FastAPI**, and **Groq (Llama 3.3 70B)**. It replaces mock data with live multi-tool execution inside a modern Bento-style React dashboard—complete with real-time execution traces, live financial calculations, web search, and a synchronized Notes Vault.

---

## Screenshots

### Main Dashboard
![FinAgent AI Dashboard](frontend/screeenhots/dashboard.png)

### Live LangGraph Execution & Tool Trace
![Live Agent Chat](frontend/screeenhots/live%20chart.png)

### Smart Notes Vault & Compound Interest Engine
![Notes Vault](frontend/screeenhots/notes.png)

---

## Key Features

* **Live Multi-Tool LangGraph Agent:** Dynamically routes user prompts to the right tool(s) and synthesizes verified responses in real time.
* **6-Tool Orchestration Matrix:**
  * **Tavily Search:** Live web and financial news search.
  * **Wikipedia:** Instant encyclopedia lookups.
  * **Safe Calculator:** AST-based secure mathematical evaluation.
  * **Date & Time:** Real-time UTC and Asia/Karachi (PKT) clock checks.
  * **Compound Interest Engine:** Quant growth projections synced with an interactive frontend widget.
  * **Notes Manager:** Save, retrieve, and manage structured notes directly from chat.
* **Real-Time Execution Trace:** Inspect every tool call, status, and execution latency inside an expandable LangGraph trace accordion.
* **Smart Notes Vault:** Persistent note storage synchronized between the React frontend and the FastAPI backend (`/api/notes`) with `localStorage` fallback.
* **Interactive Compound Interest Engine:** Adjust principal, annual rate, and time horizon sliders for instant visual projections.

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
        └── GET  /api/notes  ──► Persistent Notes Storage
