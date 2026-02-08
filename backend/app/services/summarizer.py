import json
import logging
import asyncio
from typing import List
from app.core.grok_client import get_grok_completion
from app.schemas.policy_summary import ChunkSummary

logger = logging.getLogger(__name__)

async def summarize_chunk(chunk_text: str) -> ChunkSummary:
    """
    Sends a text chunk to Grok to extract key insurance details.
    """
    prompt = f"""
    Analyze the following insurance policy text chunk.
    Extract ONLY the most **critical and significant** information. Ignore minor clauses.
    
    - Benefits: Major coverage benefits only.
    - Exclusions: Major exclusions only.
    - Limits: Key monetary limits.
    - Waiting Periods: Significant waiting periods.
    - Risk Flags: Critical risks or hidden conditions.
    - Summary Points: Top takeaways.

    Return the output strictly as Valid JSON matching this structure:
    {{
        "benefits": ["Benefit 1", "Benefit 2"],
        "exclusions": ["Exclusion 1", "Exclusion 2"],
        "limits": ["Limit 1", "Limit 2"],
        "waiting_periods": ["WP 1"],
        "risk_flags": ["Flag 1"],
        "summary_points": ["Point 1"]
    }}

    If any field has no information in this chunk, return an empty list for it.
    Do not invent information. Only extract what is explicitly present.

    Text Chunk:
    {chunk_text}
    """

    try:
        response_text = await get_grok_completion(prompt, system_message="You are an expert insurance policy analyst API. detailed and precise JSON specific output.")
        
        # Strip markdown code blocks if present
        clean_json = response_text.strip()
        if clean_json.startswith("```json"):
            clean_json = clean_json[7:]
        if clean_json.endswith("```"):
            clean_json = clean_json[:-3]
        
        data = json.loads(clean_json)
        return ChunkSummary(**data)
    except json.JSONDecodeError:
        logger.error(f"Failed to parse JSON from Grok response: {response_text}")
        return ChunkSummary()
    except Exception as e:
        logger.error(f"Error summarising chunk: {e}")
        return ChunkSummary()

async def summarize_chunks(chunks: List[str]) -> List[ChunkSummary]:
    """
    Summarizes multiple chunks in parallel with concurrency limit.
    """
    # Limit concurrent requests to avoid rate limits (3 concurrent for optimal performance)
    semaphore = asyncio.Semaphore(3) 
    
    async def sem_task(chunk):
        async with semaphore:
            return await summarize_chunk(chunk)

    tasks = [sem_task(chunk) for chunk in chunks]
    return await asyncio.gather(*tasks)
