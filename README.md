# FinAgent AI — Autonomous Smart Finance Agent

![Status](https://img.shields.io/badge/Status-Live%20%26%20Functional-10B981?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%7C%20LangGraph-6366F1?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript%20%7C%20Vite-38BDF8?style=for-the-badge)
![LLM](https://img.shields.io/badge/LLM-Groq%20Llama%203.3%2070B-F59E0B?style=for-the-badge)

**FinAgent AI** is a full-stack, autonomous financial assistant powered by **LangGraph**, **FastAPI**, and **Groq (Llama 3.3 70B)**. It replaces mock data with live multi-tool execution inside a modern Bento-style React dashboard—complete with real-time execution traces, live financial calculations, web search, and a synchronized Notes Vault.

---

## Screenshots<img width="1915" height="1081" alt="b5d98898-7ffb-40a9-8cce-0e49676c21bd" src="https://github.com/user-attachments/assets/ffab5bb1-f48d-4291-a2d7-eca1835d79a3" />


### Main Dashboard
!<img width="1915" height="1081" alt="b5d98898-7ffb-40a9-8cce-0e49676c21bd" src="https://github.com/user-attachments/assets/b322cf38-a3de-48a8-a7d4-f43946400b2f" />


### Live LangGraph Execution & Tool Trace
!<img width="1910" height="972" alt="11a24f7b-3049-41aa-9e87-cda078449d42" src="https://github.com/user-attachments/assets/23222e85-328b-4071-9c21-b4b3b9451e50" />


### Smart Notes Vault & Compound Interest Engine
!<img width="1890" height="917" alt="b79a3809-4339-4a2b-ae24-fa15681f0e4c" src="https://github.com/user-attachments/assets/c53c4c77-8015-47f5-b53d-6d51ea305af9" />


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
