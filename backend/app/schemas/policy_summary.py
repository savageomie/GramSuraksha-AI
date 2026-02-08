from typing import List, Optional
from pydantic import BaseModel, Field

class PolicySummaryResponse(BaseModel):
    summary: List[str] = Field(..., description="Key points summary of the policy")
    benefits: List[str] = Field(..., description="List of coverage benefits")
    exclusions: List[str] = Field(..., description="List of policy exclusions")
    risk_flags: List[str] = Field(..., description="Potential risks or limits to be aware of")
    simple_explanation: str = Field(..., description="A simple, rural-friendly explanation of the policy")

class ChunkSummary(BaseModel):
    """Intermediate schema for chunk-level extraction"""
    benefits: List[str] = []
    exclusions: List[str] = []
    limits: List[str] = []
    waiting_periods: List[str] = []
    risk_flags: List[str] = []
    summary_points: List[str] = []
