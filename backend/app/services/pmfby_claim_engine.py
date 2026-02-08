import json
import logging
from app.core.grok_client import get_grok_completion
from app.schemas.pmfby_claim import PMFBYClaimRequest, PMFBYClaimResponse
from app.services.claim_normalizer import normalize_claim_input
from app.services.language_generator import get_application_prompt_template

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """
You are an expert PMFBY (Pradhan Mantri Fasal Bima Yojana) Claims Assistant.
Your job is to analyze farmer inputs and generate a structured, ready-to-submit claim packet.

Rules:
1. Validate eligibility logic (e.g., date of loss < 72 hours usually required, but don't reject, just warn in summary).
2. 'application_text' must be a FORMAL letter in the requested language.
3. List strictly relevant documents (e.g., 7/12 extract is mandatory).
4. Output JSON only.
"""

async def generate_claim_packet(request: PMFBYClaimRequest) -> PMFBYClaimResponse:
    try:
        # 1. Normalize Input
        clean_data = normalize_claim_input(request.model_dump())
        
        # 2. Prepare Prompt
        lang_instruction = get_application_prompt_template(clean_data['language'])
        
        user_prompt = f"""
        Farmer Data:
        - Crop: {clean_data['crop_name']}
        - Area: {clean_data['area_acres']} Acres
        - Loss Reason: {clean_data['damage_reason']}
        - Date of Loss: {clean_data['date_of_loss']}
        - Location: {clean_data['village_name']}, {clean_data['district_name']}
        - Bank Account Linked: {clean_data['bank_account_linked']}
        - Language: {clean_data['language']}
        
        Task:
        1. Summarize the claim potential.
        2. {lang_instruction}
        3. List required documents (Generic + Specific to reason).
        4. Provide submission steps (Offline/Bank + Online App).
        
        Return JSON format matching:
        {{
          "claim_summary": "...",
          "application_text": "...",
          "required_documents": ["..."],
          "submission_steps": ["..."],
          "confidence": 0.95
        }}
        """
        
        # 3. Call AI
        response_text = await get_grok_completion(user_prompt, SYSTEM_PROMPT)
        
        # 4. Parse JSON
        # Clean potential markdown
        if response_text.startswith("```json"):
            response_text = response_text.replace("```json", "").replace("```", "")
        elif response_text.startswith("```"):
            response_text = response_text.replace("```", "")
            
        data = json.loads(response_text.strip())
        
        return PMFBYClaimResponse(**data)

    except Exception as e:
        logger.error(f"PMFBY Engine Error: {e}")
        # Fallback mechanism could go here, but for now re-raise or return empty
        raise e
