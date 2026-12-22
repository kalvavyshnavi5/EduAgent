
import time
from google import genai
from config import GEMINI_API_KEY, MODEL

def tutor_agent(question):
    if not GEMINI_API_KEY:
        return "Please configure your Gemini API key in the .env file."

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)

        prompt = f"""
        You are EduAgent, a friendly AI tutor.
        Explain the following question in simple language.
        Give examples suitable for a student.

        Student question: {question}
        """

        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model=MODEL,
                    contents=prompt
                )

                if response.text:
                    return response.text

                return "No response received. Please try again."

            except Exception as error:
                error_message = str(error)

                if ("503" in error_message or "UNAVAILABLE" in error_message) and attempt < 2:
                    time.sleep(2 ** (attempt + 1))
                    continue

                return f"AI Tutor error: {error_message}"

    except Exception as error:
        return f"AI Tutor error: {error}"
