from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import datetime

class ClaimStep(BaseModel):
    step_id: str
    description: str
    user_input: Optional[Dict[str, Any]] = None
    ai_feedback: Optional[str] = None
    status: str = "pending" # pending, completed, skipped
    timestamp: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())

class Claim(BaseModel):
    claim_id: str = Field(..., description="Unique Claim ID")
    user_id: str = Field(..., description="Owner User ID")
    scheme_name: str = Field(..., description="e.g., 'PMFBY'")
    status: str = "draft" # draft, submitted, completed
    current_step_id: str = "init"
    steps_history: List[ClaimStep] = []
    summary: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
