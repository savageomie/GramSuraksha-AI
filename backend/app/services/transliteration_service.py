import os
import json
import logging
import httpx
from openai import OpenAI
from dotenv import load_dotenv
from app.services.cache_service import transliteration_cache

load_dotenv()
logger = logging.getLogger(__name__)

# Support both GROQ_API_KEY and GROK_API_KEY for backward compatibility
api_key = os.getenv("GROQ_API_KEY") or os.getenv("GROK_API_KEY")

client = OpenAI(
    api_key=api_key,
    base_url="https://api.groq.com/openai/v1"
)

TRANSLITERATE_SYSTEM_PROMPT = """
You are a transliteration expert for Indian languages (Hindi, Marathi).
Your task is to take Romanized/English input and convert it into the NATIVE SCRIPT (Devanagari).

Rules:
1. If the input is Romanized (e.g., "mujhe bima yojana ke baare mai batao"), TRANSLITERATE it exactly into the native script ("मुझे बीमा योजना के बारे में बताओ").
2. If the input is already in the native script, keep it as is.
3. Return ONLY the converted string. No explanations.

Target Language: {language}
"""

async def transliterate_text(text: str, language: str) -> str:
    """
    High-speed transliteration using Google Input Tools API with LLM fallback and caching.
    """
    if not text or language == "en":
        return text

    # Check cache first
    cached_result = transliteration_cache.get(text, language, "transliteration")
    if cached_result:
        return cached_result

    logger.info(f"🔄 Transliterating: '{text}' to {language}")

    # Try Google Input Tools API first (Much faster)
    try:
        itc = "hi-t-i0-und" if language == "hi" else "mr-t-i0-und"
        url = "https://inputtools.google.com/request"
        params = {
            "itc": itc,
            "num": 1,
            "cp": 0,
            "cs": 1,
            "ie": "utf-8",
            "oe": "utf-8",
            "app": "test",
            "text": text
        }
        
        async with httpx.AsyncClient() as httpx_client:
            response = await httpx_client.get(url, params=params, timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                if data[0] == "SUCCESS":
                    # data[1][0][1][0] contains the first candidate for the first word/phrase
                    result = data[1][0][1][0]
                    logger.info(f"✅ Google API Result: '{result}'")
                    # Store in cache
                    transliteration_cache.set(text, language, result, "transliteration")
                    return result
    except Exception as e:
        logger.warning(f"⚠️ Google Transliteration API failed, falling back to LLM: {e}")

    # Fallback to LLM (Grok)
    try:
        lang_name = "Hindi" if language == "hi" else "Marathi"
        
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",  # Fast transliteration fallback
            messages=[
                {"role": "system", "content": TRANSLITERATE_SYSTEM_PROMPT.format(language=lang_name)},
                {"role": "user", "content": text}
            ],
            temperature=0.1
        )

        result = response.choices[0].message.content.strip()
        logger.info(f"✅ LLM Fallback Result: '{result}'")
        # Store in cache
        transliteration_cache.set(text, language, result, "transliteration")
        return result
    except Exception as e:
        logger.error(f"❌ Transliteration Fallback Error: {e}")
        return text
