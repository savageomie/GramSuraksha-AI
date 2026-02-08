import json
import logging
from app.core.grok_client import get_grok_completion

logger = logging.getLogger(__name__)

class ChatService:
    @staticmethod
    async def get_response(transcript: str, language_code: str) -> dict:
        """
        Sends transcript to AI and gets a structured response.
        """
        lang_map = {"en": "English", "hi": "Hindi", "mr": "Marathi"}
        lang_name = lang_map.get(language_code, language_code)
        
        prompt = f"""
        You are GramSuraksha AI, a helpful insurance assistant for rural India.
        
        User input ({lang_name}): "{transcript}"
        
        Tasks:
        1. Identify Intent (Query, Greeting, Complaint, Recommendation).
        2. Generate a simple, polite response in {lang_name}.
        3. If the language is Hindi or Marathi, you MUST use the NATIVE DEVANAGARI SCRIPT. Do not use Romanized text.
        4. If Query, answer it briefly.
        
        Output Strictly JSON:
        {{
            "intent": "...",
            "ai_response": "..."
        }}
        """
        
        try:
            # Call AI (Assuming get_grok_completion exists from previous context)
            response_text = await get_grok_completion(prompt, system_message="Output JSON only.")
            
            # Clean and Parse JSON
            clean_text = response_text.replace("```json", "").replace("```", "").strip()
            data = json.loads(clean_text)
            
            return {
                "intent": data.get("intent", "query"),
                "ai_response": data.get("ai_response", "I heard you, but could not generate a response.")
            }
            
        except Exception as e:
            logger.error(f"AI Service Error: {e}")
            return {
                "intent": "error",
                "ai_response": "Sorry, I am facing technical issues."
            }
