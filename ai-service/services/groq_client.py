import os
import time
import logging
from groq import Groq

logger = logging.getLogger(__name__)

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

def call_groq(messages, temperature=0.3, max_tokens=1000):
    """
    Call Groq API with retry logic.
    Returns None if request fails.
    """

    api_key = os.getenv("GROQ_API_KEY", "")

    if not api_key:
        logger.warning("GROQ_API_KEY not set — returning fallback")
        return None

    for attempt in range(3):
        try:
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )

            return response.choices[0].message.content

        except Exception as e:
            logger.error(f"Groq attempt {attempt + 1}/3 failed: {e}")

            if attempt < 2:
                time.sleep(2 ** attempt)

    return None