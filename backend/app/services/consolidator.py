from typing import List, Set
from app.schemas.policy_summary import ChunkSummary, PolicySummaryResponse
from app.core.grok_client import get_grok_completion
import logging

logger = logging.getLogger(__name__)

async def consolidate_summaries(chunk_summaries: List[ChunkSummary], language: str = "en") -> PolicySummaryResponse:
    """
    Merges multiple chunk summaries into a final coherent policy summary.
    Removes duplicates and generates a simple rural-friendly explanation in the target language.
    """
    
    # Aggregation containers (using Sets to remove exact duplicates)
    all_benefits: Set[str] = set()
    all_exclusions: Set[str] = set()
    all_limits: Set[str] = set()
    all_risk_flags: Set[str] = set()
    all_summary_points: List[str] = [] # Keep list for summary flow
    
    for cs in chunk_summaries:
        all_benefits.update(cs.benefits)
        all_exclusions.update(cs.exclusions)
        all_limits.update(cs.limits)
        
        # Combine limits into risk flags if appropriate
        all_risk_flags.update(cs.risk_flags)
        
        all_summary_points.extend(cs.summary_points)

    consolidated_data_str = f"""
    Benefits: {list(all_benefits)}
    Exclusions: {list(all_exclusions)}
    Limits: {list(all_limits)}
    Risk Flags: {list(all_risk_flags)}
    Key Points: {all_summary_points}
    """

    prompt = f"""
    You are an expert insurance translator and simplifier for rural India (Gram Suraksha).
    
    I will provide aggregated points from a policy document. 
    Your task is to **FILTER, SUMMARIZE, and TRANSLATE**.

    Input Data:
    {consolidated_data_str}

    ### INSTRUCTIONS:
    1. **AGGRESSIVE FILTERING**: The input may have 50+ items. You must **reduce this to only the top 5-7 most critical points** for each category.
       - Ignore minor technical details.
       - Merge similar points.
       - if there are >10 risks, group them into broad categories.
    
    2. **STRICT TRANSLATION (CRITICAL)**: 
       - The output values MUST be in the **{language}** language using the **NATIVE SCRIPT**.
       - **Hindi ('hi')**: Use Devanagari (e.g., "दुर्घटना बीमा"). NO English characters.
       - **Marathi ('mr')**: Use Devanagari (e.g., "अपघात विमा"). NO English characters.
       - **English ('en')**: Use standard English.
    
    3. **Simple Explanation**: Write a short paragraph (max 3 sentences) explaining the policy like you are talking to a 5-year-old in a village.

    ### OUTPUT FORMAT (JSON Only):
    Return strict JSON where keys are English, but ALL VALUES are in {language} Native Script.
    {{
        "summary": ["Key Point 1 (Translated)", "Key Point 2 (Translated)"],
        "benefits": ["Benefit 1 (Translated)", ...max 5 items],
        "exclusions": ["Exclusion 1 (Translated)", ...max 5 items],
        "risk_flags": ["Risk 1 (Translated)", ...max 5 items],
        "simple_explanation": "Translated simple explanation."
    }}
    """
    
    try:
        response_text = await get_grok_completion(prompt, system_message="You are a helpful assistant for rural insurance understanding. Return strict JSON.")
        
        # Cleanup JSON
        clean_json = response_text.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
            
        import json
        data = json.loads(clean_json)
        return PolicySummaryResponse(**data)
        
    except Exception as e:
        logger.error(f"Error in consolidation: {e}")
        # Fallback if AI fails: just return raw aggregated lists
        return PolicySummaryResponse(
            summary=list(set(all_summary_points))[:10],
            benefits=list(all_benefits),
            exclusions=list(all_exclusions),
            risk_flags=list(all_risk_flags),
            simple_explanation="Could not generate simple explanation due to error. Please check the lists above."
        )
