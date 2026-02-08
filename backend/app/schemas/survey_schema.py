from pydantic import BaseModel
from typing import Dict, List, Any, Optional

class SkippedQuestion(BaseModel):
    question_id: str
    reason: str

class SurveyPrefillResponse(BaseModel):
    prefilled_fields: Dict[str, Any]
    skipped_questions: List[SkippedQuestion]

class RecommendationPlan(BaseModel):
    plan_name: str
    type: str
    reason: str
    priority: int

class SurveyRequest(BaseModel):
    occupation: str
    monthly_income: str
    land_size: str
    health_issues: str
    risk_concerns: List[str]
    language: str
    family_size: Optional[str] = None
    loan_burden: Optional[str] = None
    dependents: Optional[int] = None
    livestock: Optional[str] = None
    hospital_visits: Optional[str] = None

class SurveyResponse(BaseModel):
    recommended_plans: List[RecommendationPlan]
    summary: str
