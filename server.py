import os
import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_core.messages import HumanMessage
from agent import graph

app = FastAPI(title="Smart Finance Agent API")

# Allow frontend to talk to backend (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def root():
    return {"status": "Smart Finance Agent API is running!"}

# 1. Chat Endpoint (Runs your LangGraph Agent)
@app.post("/api/chat")
def chat(req: ChatRequest):
    tool_calls = []
    final_answer = ""

    for event in graph.stream(
        {"messages": [HumanMessage(content=req.message)]},
        stream_mode="values"
    ):
        msg = event["messages"][-1]
        if hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                tool_calls.append({
                    "name": tc["name"],
                    "args": tc["args"]
                })
        elif msg.type == "ai" and msg.content:
            final_answer = msg.content

    return {
        "answer": final_answer,
        "tools_used": tool_calls
    }

# 2. Notes Endpoint (Loads saved notes from notes.json)
@app.get("/api/notes")
def get_notes():
    if os.path.exists("notes.json"):
        with open("notes.json", "r", encoding="utf-8") as f:
            return {"notes": json.load(f)}
    return {"notes": []}