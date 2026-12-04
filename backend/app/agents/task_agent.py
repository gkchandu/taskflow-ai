
import json
from typing import TypedDict

from langgraph.graph import StateGraph, START, END

from backend.app.services.gemini_service import generate_response


# 1. Define the agent state
class TaskAgentState(TypedDict):
    task_description: str
    analysis: str
    task_type: str
    priority: str
    worker_type: str
    reason: str


# 2. Analyze the task
def analyze_task(state: TaskAgentState):

    description = state["task_description"]

    prompt = f"""
    You are an intelligent task analysis assistant.

    Analyze this task:

    {description}

    Explain:
    1. What the task is asking to accomplish.
    2. What main operations are required.

    Keep your explanation simple and concise.
    """

    result = generate_response(prompt)

    return {"analysis": result}


# 3. Classify the task
def classify_task(state: TaskAgentState):

    description = state["task_description"]

    prompt = f"""
    Classify the following task into exactly ONE category.

    Task:
    {description}

    Available categories:
    csv_processing
    text_summarization
    pdf_generation
    text_analysis
    email_drafting
    other

    Return ONLY the category name.
    """

    result = generate_response(prompt)

    allowed_categories = {
        "csv_processing",
        "text_summarization",
        "pdf_generation",
        "text_analysis",
        "email_drafting",
        "other"
    }

    task_type = result.strip().lower()

    if task_type not in allowed_categories:
        task_type = "other"

    return {"task_type": task_type}


# 4. Assign priority and recommend a worker
def schedule_task(state: TaskAgentState):

    prompt = f"""
    You are an intelligent task scheduling assistant.

    Analyze the following information:

    Task description: {state["task_description"]}
    Task category: {state["task_type"]}
    Task analysis: {state["analysis"]}

    Choose exactly ONE priority:
    low, normal, high

    Priority guidelines:
    - high: urgent, time-critical, or computationally demanding tasks
    - normal: regular tasks with standard requirements
    - low: non-urgent or simple background tasks

    Choose exactly ONE worker type:

    data_worker: CSV processing and data calculations
    text_worker: text summarization and text analysis
    document_worker: PDF and document generation
    communication_worker: email drafting
    general_worker: tasks outside the above categories

    Return ONLY valid JSON in this exact format:

    {{
        "priority": "normal",
        "worker_type": "text_worker",
        "reason": "Short explanation of your decision"
    }}

    Do not include Markdown or code fences.
    """

    result = generate_response(prompt)

    # Remove optional Markdown code fences
    cleaned_result = result.strip()

    if cleaned_result.startswith("```"):
        cleaned_result = cleaned_result.replace("```json", "", 1)
        cleaned_result = cleaned_result.replace("```", "").strip()

    # Convert the JSON response into a Python dictionary
    decision = json.loads(cleaned_result)

    # Validate priority
    allowed_priorities = {"low", "normal", "high"}

    priority = decision.get("priority", "").lower()

    if priority not in allowed_priorities:
        raise ValueError("Invalid priority returned by Gemini")

    # Validate worker type
    allowed_workers = {
        "data_worker",
        "text_worker",
        "document_worker",
        "communication_worker",
        "general_worker"
    }

    worker_type = decision.get("worker_type", "").lower()

    if worker_type not in allowed_workers:
        raise ValueError("Invalid worker type returned by Gemini")

    reason = decision.get("reason", "").strip()

    if not reason:
        raise ValueError("Gemini did not provide a scheduling reason")

    return {
        "priority": priority,
        "worker_type": worker_type,
        "reason": reason
    }


# 5. Build the LangGraph workflow
builder = StateGraph(TaskAgentState)

builder.add_node("analyze_task", analyze_task)
builder.add_node("classify_task", classify_task)
builder.add_node("schedule_task", schedule_task)

builder.add_edge(START, "analyze_task")
builder.add_edge("analyze_task", "classify_task")
builder.add_edge("classify_task", "schedule_task")
builder.add_edge("schedule_task", END)

# 6. Compile the graph
task_agent = builder.compile()
