import logging
import google.generativeai as genai
from typing import Optional
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    _model = genai.GenerativeModel('gemini-2.5-flash')
else:
    _model = None


def generate_llm_response(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Generates a response using Gemini 2.5 Flash."""
    if not _model:
        return None
    try:
        response = _model.generate_content(f"System Instructions:\n{system_prompt}\n\nUser Prompt:\n{user_prompt}")
        return response.text
    except Exception as e:
        logger.error(f"Gemini API Error: {e}")
        return None
