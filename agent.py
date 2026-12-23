from dotenv import load_dotenv
load_dotenv()

from typing import Literal
from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage
from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.prebuilt import ToolNode
from tools import ALL_TOOLS

# 1. LLM setup with tools bound
llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0)
llm_with_tools = llm.bind_tools(ALL_TOOLS, parallel_tool_calls=False)

SYSTEM_PROMPT = """You are a Smart Finance Research and Task Agent.
You have access to 6 tools: tavily_search, wikipedia_search, safe_calculator, get_current_datetime, manage_notes, and compound_interest_calculator.
Always fulfill multi-step requests carefully:
1. Search latest news with source links when asked.
2. Explain core concepts using Wikipedia.
3. Use get_current_datetime and safe_calculator for exact date/math calculations.
4. Save clear summaries using manage_notes when requested."""

# 2. Agent Node
def agent_node(state: MessagesState):
    messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

# 3. Conditional Edge (Should continue to tools or end?)
def should_continue(state: MessagesState) -> Literal["tools", END]:
    last_message = state["messages"][-1]
    if last_message.tool_calls:
        return "tools"
    return END

# 4. Build the Graph
builder = StateGraph(MessagesState)
builder.add_node("agent", agent_node)
builder.add_node("tools", ToolNode(ALL_TOOLS))

builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", should_continue, ["tools", END])
builder.add_edge("tools", "agent")

graph = builder.compile()

# 5. Run the Challenge Scenario!
if __name__ == "__main__":
    print("=== Smart Finance Research Agent Initialized ===\n")
    challenge_prompt = (
        "Search for the latest news in personal finance and inflation, "
        "explain the main concept of inflation using Wikipedia, "
        "calculate how many days are left until the end of this month, "
        "and save a summary of everything to my notes."
    )
    print(f"User: {challenge_prompt}\n" + "-"*50)

    # Stream steps so we can see every tool the agent calls!
    for event in graph.stream({"messages": [HumanMessage(content=challenge_prompt)]}, stream_mode="values"):
        msg = event["messages"][-1]
        if hasattr(msg, "tool_calls") and msg.tool_calls:
            for tc in msg.tool_calls:
                print(f"[Tool Called] -> {tc['name']} | Args: {tc['args']}")
        elif msg.type == "ai" and msg.content:
            print(f"\nAssistant:\n{msg.content}\n")