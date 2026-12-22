
from google import genai
from config import GEMINI_API_KEY, MODEL

def assessor_agent(topic):
    if not GEMINI_API_KEY:
        return "Please configure your Gemini API key in the .env file."

    try:
        client = genai.Client(api_key=GEMINI_API_KEY)

        prompt = f"""
You are an educational assessment agent.

Create exactly 5 multiple-choice questions about {topic}.

IMPORTANT FORMATTING RULES:
1. Display each question separately.
2. Put every option on a new line.
3. Keep a blank line between questions.
4. Display the correct answer on a separate line.
5. Display the explanation on a separate line.
6. Do not combine multiple questions into one paragraph.
7. Do not use Markdown table format.

Use exactly this format:

Question 1: [Write question here]

A) [Option A]
B) [Option B]
C) [Option C]
D) [Option D]

Correct Answer: [Correct option]

Explanation: [Short explanation]

Repeat the same format for Questions 2, 3, 4 and 5.
"""

        response = client.models.generate_content(
            model=MODEL,
            contents=prompt
        )

        return response.text

    except Exception as error:
        return f"Assessment error: {error}"
