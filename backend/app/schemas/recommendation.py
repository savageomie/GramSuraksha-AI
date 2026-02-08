from typing import List, Optional, Any
from pydantic import BaseModel, Field

class SurveyInput(BaseModel):
    family_size: str = Field(..., description="e.g. '3-4'")
    income_range: str = Field(..., description="e.g. '₹10,000 - ₹20,000'")
    occupation: str = Field(..., description="e.g. 'Farmer'")
    land_size: str = Field(..., description="e.g. 'Small'")
    health_issues: str = Field(..., description="e.g. 'Yes'")
    loan_burden: str = Field(..., description="e.g. 'Low'")
    dependents: int = Field(..., description="Number of dependents")
    livestock: str = Field(..., description="e.g. 'Yes'")
    hospital_visits: str = Field(..., description="e.g. 'Occasionally'")
    risk_concerns: List[str] = Field(..., description="List of concerns, e.g. ['Health Issues']")

class RecommendationItem(BaseModel):
    plan_name: str
    plan_type: str = Field(..., description="health | crop | life | livestock | mixed")
    priority: int
    reason: str
    coverage_focus: List[str]
    confidence: float

class RecommendationResponse(BaseModel):
    recommendations: List[RecommendationItem]
