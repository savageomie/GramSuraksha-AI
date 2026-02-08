import json
import logging
from app.core.grok_client import get_grok_completion
from app.models.claim import Claim, ClaimStep
from app.services.scheme_context import SchemeContext

logger = logging.getLogger(__name__)

class ClaimGuidanceEngine:
    
    @staticmethod
    async def get_next_guidance(claim: Claim, user_input: str = None, language: str = "en") -> ClaimStep:
        """
        Determines the next step and generates AI guidance logic.
        """
        scheme = SchemeContext.get_pmfby_context() # Hardcoded for demo
        
        # Construct Prompt
        prompt = f"""
        You are an expert Government Insurance Claims Assistant (Gram Suraksha).
        
        Context:
        - Scheme: {scheme['name']}
        - Current Status: {claim.status}
        - Current Step: {claim.current_step_id}
        - User Language: {language}
        - Previous Steps: {json.dumps([s.model_dump() for s in claim.steps_history], default=str)}
        
        User Input: "{user_input}"
        
        Task:
        1. Analyze user input (if any) to validate the previous step.
        2. Determine the NEXT logical step based on the scheme workflow: {json.dumps(scheme['steps_flow'])}
        3. Generate a friendly, simple explanation (in {language}) of what to do next.
        4. If the language is 'hi' or 'mr', you MUST use the NATIVE DEVANAGARI SCRIPT. Do not use Romanized text.
        5. If the user asked a question, answer it based on the Scheme Rules: {json.dumps(scheme['eligibility'])}
        
        Output JSON Format (STRICTLY VALID JSON ONLY):
        {{
            "next_step_id": "string",
            "ai_message": "string (Hindi/Marathi text in Devanagari)",
            "status": "pending" | "completed"
        }}
        """
        
        try:
            response_text = await get_grok_completion(prompt, system_message="Output strictly JSON.")
            
            # Robust JSON cleaning
            content = response_text.strip()
            if content.startswith("```json"):
                content = content.replace("```json", "").replace("```", "")
            elif content.startswith("```"):
                content = content.replace("```", "")
            
            data = json.loads(content.strip())
            
            return ClaimStep(
                step_id=data.get("next_step_id", claim.current_step_id),
                description=data.get("ai_message", "Please clarify."),
                status=data.get("status", "pending")
            )
            
        except Exception as e:
            logger.error(f"❌ Guidance Engine Error: {str(e)}")
            logger.error(f"❌ Error type: {type(e).__name__}")
            # Try to log the raw response if it failed during JSON parsing
            try:
                if 'response_text' in locals():
                    logger.error(f"❌ Raw Response before failure: {response_text}")
            except:
                pass
                
            return ClaimStep(
                step_id=claim.current_step_id,
                description="I am having trouble connecting. Please try again.",
                status="error"
            )
