import os
import json
import ast
import operator
from datetime import datetime
import pytz
import wikipedia
from tavily import TavilyClient
from langchain_core.tools import tool

# ---------------------------------------------------------
# 1. TAVILY SEARCH TOOL (Real-time info with links)
# ---------------------------------------------------------
@tool
def tavily_search(query: str) -> str:
    """Search the web for real-time news and information with source links."""
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        return "Error: TAVILY_API_KEY is missing in .env file."
    client = TavilyClient(api_key=api_key)
    results = client.search(query=query, max_results=3)
    output = []
    for r in results.get("results", []):
        output.append(f"Title: {r['title']}\nURL: {r['url']}\nSummary: {r['content']}\n")
    return "\n".join(output) if output else "No results found."

# ---------------------------------------------------------
# 2. WIKIPEDIA TOOL (Background knowledge)
# ---------------------------------------------------------
@tool
def wikipedia_search(topic: str) -> str:
    """Fetch concise background knowledge and summary of a concept from Wikipedia."""
    try:
        return wikipedia.summary(topic, sentences=4, auto_suggest=True)
    except Exception as e:
        return f"Wikipedia error: {str(e)}"

# ---------------------------------------------------------
# 3. SAFE CALCULATOR (Multi-step math WITHOUT eval())
# ---------------------------------------------------------
_ALLOWED_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
    ast.USub: operator.neg,
}

def _safe_eval(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    elif isinstance(node, ast.BinOp) and type(node.op) in _ALLOWED_OPS:
        return _ALLOWED_OPS[type(node.op)](_safe_eval(node.left), _safe_eval(node.right))
    elif isinstance(node, ast.UnaryOp) and type(node.op) in _ALLOWED_OPS:
        return _ALLOWED_OPS[type(node.op)](_safe_eval(node.operand))
    raise ValueError("Unsupported or unsafe mathematical expression.")

@tool
def safe_calculator(expression: str) -> str:
    """Safely evaluate multi-step mathematical expressions (e.g., '(31 - 23) * 24')."""
    try:
        tree = ast.parse(expression, mode='eval')
        result = _safe_eval(tree.body)
        return str(result)
    except Exception as e:
        return f"Calculation error: {str(e)}"

# ---------------------------------------------------------
# 4. DATE & TIME TOOL (Any Timezone)
# ---------------------------------------------------------
@tool
def get_current_datetime(timezone: str = "Asia/Karachi") -> str:
    """Get current date, time, and day of the week for any timezone (e.g., 'Asia/Karachi', 'UTC')."""
    try:
        tz = pytz.timezone(timezone)
        now = datetime.now(tz)
        return now.strftime("%A, %B %d, %Y at %I:%M %p %Z (Total days in month info available via logic)")
    except Exception as e:
        return f"Timezone error: {str(e)}. Use valid pytz names like 'UTC' or 'Asia/Karachi'."

# ---------------------------------------------------------
# 5. NOTES MANAGER (Save, List, Search, Delete)
# ---------------------------------------------------------
NOTES_FILE = "notes.json"

def _load_notes() -> list:
    if not os.path.exists(NOTES_FILE):
        return []
    with open(NOTES_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def _save_notes(notes: list):
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        json.dump(notes, f, indent=2)

@tool
def manage_notes(action: str, title: str = "", content: str = "", query: str = "") -> str:
    """
    Manage personal notes. 
    action: 'save', 'list', 'search', or 'delete'.
    Provide title & content for 'save', query for 'search', title for 'delete'.
    """
    notes = _load_notes()
    action = action.lower().strip()

    if action == "save":
        if not title or not content:
            return "Error: Both 'title' and 'content' are required to save a note."
        notes.append({
            "id": len(notes) + 1,
            "title": title,
            "content": content,
            "saved_at": datetime.now().strftime("%Y-%m-%d %H:%M")
        })
        _save_notes(notes)
        return f"Success: Note '{title}' saved to {NOTES_FILE}."

    elif action == "list":
        if not notes:
            return "No notes found."
        return "\n".join([f"[{n['id']}] {n['title']}: {n['content']}" for n in notes])

    elif action == "search":
        matches = [n for n in notes if query.lower() in n['title'].lower() or query.lower() in n['content'].lower()]
        if not matches:
            return f"No notes matching '{query}'."
        return "\n".join([f"[{n['id']}] {n['title']}: {n['content']}" for n in matches])

    elif action == "delete":
        new_notes = [n for n in notes if n['title'].lower() != title.lower()]
        if len(new_notes) == len(notes):
            return f"No note found with exact title '{title}'."
        _save_notes(new_notes)
        return f"Deleted note titled '{title}'."

    return "Invalid action. Choose from: save, list, search, delete."

# ---------------------------------------------------------
# 6. CUSTOM DOMAIN TOOL (Finance: Compound Interest)
# ---------------------------------------------------------
@tool
def compound_interest_calculator(principal: float, annual_rate_percent: float, years: int) -> str:
    """Calculate future investment value using compound interest (compounded annually)."""
    amount = principal * ((1 + (annual_rate_percent / 100)) ** years)
    profit = amount - principal
    return (
        f"Principal: ${principal:,.2f}\n"
        f"Annual Rate: {annual_rate_percent}%\n"
        f"Years: {years}\n"
        f"Future Value: ${amount:,.2f}\n"
        f"Total Profit: ${profit:,.2f}"
    )

ALL_TOOLS = [
    tavily_search,
    wikipedia_search,
    safe_calculator,
    get_current_datetime,
    manage_notes,
    compound_interest_calculator
]