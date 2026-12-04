
from backend.app.agents.task_agent import task_agent

result = task_agent.invoke({
    "task_description": (
        "Draft a professional email requesting project approval."
    )
})

print("\n========== AI TASK ANALYSIS ==========\n")

print("Task Description:")
print(result["task_description"])

print("\nAI Analysis:")
print(result["analysis"])

print("\nTask Category:")
print(result["task_type"])

print("\nAssigned Priority:")
print(result["priority"])

print("\nRecommended Worker:")
print(result["worker_type"])

print("\nScheduling Reason:")
print(result["reason"])

print("\n======================================")
