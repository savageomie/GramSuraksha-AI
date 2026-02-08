import os
import logging
from openai import AsyncOpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logger = logging.getLogger(__name__)

# Initialize Groq Cloud client (support both GROQ_API_KEY and GROK_API_KEY)
GROK_API_KEY = os.getenv("GROQ_API_KEY") or os.getenv("GROK_API_KEY")
GROK_BASE_URL = "https://api.groq.com/openai/v1"

# Auto-detect if using Groq (key starts with gsk_)
IS_GROQ = True
if GROK_API_KEY and GROK_API_KEY.startswith("gsk_"):
    logger.info("✅ Detected Groq Cloud API Key. Using Groq endpoint.")
else:
    logger.warning("⚠️ API key format doesn't match Groq (should start with gsk_)")

if not GROK_API_KEY:
    logger.warning("GROK_API_KEY is not set. AI features will fail.")

client = AsyncOpenAI(
    api_key=GROK_API_KEY,
    base_url=GROK_BASE_URL,
)

async def get_grok_completion(prompt: str, system_message: str = "You are a helpful insurance assistant.") -> str:
    """
    Helper function to get text completion from Grok (or Groq).
    """
    try:
        # Select model based on provider
        model = "llama-3.1-8b-instant" if IS_GROQ else "grok-2-latest"
        
        response = await client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": prompt},
            ],
            temperature=0.0 # Low temperature for factual extraction
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f"❌ Error calling Groq API: {str(e)}")
        logger.error(f"❌ Error type: {type(e).__name__}")
        raise
