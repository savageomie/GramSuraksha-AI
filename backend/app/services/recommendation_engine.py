import json
import logging
from typing import List
from app.core.grok_client import get_grok_completion
from app.schemas.recommendation import RecommendationItem, RecommendationResponse

logger = logging.getLogger(__name__)

async def get_insurance_recommendations(normalized_data: dict) -> RecommendationResponse:
    """
    Uses Grok to generate insurance recommendations based on normalized survey data.
    """
    
    prompt = f"""
    You are an expert AI Insurance Advisor for rural India (Gram Suraksha).
    
    Based on the following household profile, recommend the most Critical insurance plans.
    Rank them by priority (1 = highest).
    
    Profile:
    {json.dumps(normalized_data, indent=2)}
    
    Reasoning Constraints:
    - If 'semantic_financial_stress' is 'critical_debt_stress', prioritize low-cost or micro-insurance.
    - If 'semantic_asset_base' is 'small_landholder', prioritize Crop/Livestock insurance over Life.
    - If 'semantic_health_risk' is high, Health insurance is Priority 1.
    - Balance trade-offs between coverage and affordability.
    
    Output Format:
    Return strictly a JSON object with a "recommendations" list.
    Each item must have:
    - plan_name: (Generic name, e.g., "Pradhan Mantri Fasal Bima Yojana" or "Micro Health Cover")
    - plan_type: "health" | "crop" | "life" | "livestock" | "mixed"
    - priority: 1 (highest) to 3 (lowest)
    - reason: A simple, rural-friendly explanation of why this is needed.
    - coverage_focus: List of key coverages (e.g., ["Hospitalization", "Drought"]).
    - confidence: A float between 0.0 and 1.0 representing your confidence in this recommendation given the data.

    No markdown. No commentary. Just JSON.
    """
    
    try:
        response_text = await get_grok_completion(prompt, system_message="You are a rural insurance expert AI that outputs valid JSON.")
        
        # Clean JSON
        clean_json = response_text.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
            
        data = json.loads(clean_json)
        
        # Validate against schema
        return RecommendationResponse(**data)
        
    except Exception as e:
        logger.error(f"Error in recommendation engine: {e}")
        # Return fallback or empty response
        return RecommendationResponse(recommendations=[])
