
from google import genai
from config import GEMINI_API_KEY, MODEL

def planner_agent(subject, hours, goal):
    if not GEMINI_API_KEY:
        return "Please configure your Gemini API key in the .env file."

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)

        prompt = f"""
        You are an intelligent study planner.
        Create a simple daily study plan.

        Subject: {subject}
        Available hours per day: {hours}
        Learning goal: {goal}

        Include study sessions, breaks and revision.
        Use a clear and easy-to-follow format.
        """

        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )

        return response.text

    except Exception as error:
        return f"Planner error: {error}"
