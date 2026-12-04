
from backend.app.services.gemini_service import generate_response

prompt = "Explain distributed task orchestration in 3 simple sentences."

print("\nSending request to Gemini...\n")

answer = generate_response(prompt)

print("Gemini Response:")
print("------------------------------")
print(answer)
print("------------------------------")
