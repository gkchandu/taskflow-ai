
from google import genai
from google.genai import types

from backend.app.core.config import settings


# Read Gemini API key from centralized settings
GEMINI_API_KEY = settings.GEMINI_API_KEY

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY not found in environment configuration"
    )


# Initialize Gemini client
client = genai.Client(
    api_key=GEMINI_API_KEY,
    http_options=types.HttpOptions(timeout=30000)
)


MODEL_NAME = "gemini-3.5-flash-lite"


def generate_response(prompt: str) -> str:
    try:
        print("Connecting to Gemini...", flush=True)

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        if not response.text:
            raise RuntimeError("Gemini returned an empty response")

        return response.text

    except Exception as error:
        print("Gemini API error:", type(error).__name__, str(error))
        raise
