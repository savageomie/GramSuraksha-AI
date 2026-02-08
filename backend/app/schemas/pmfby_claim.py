from pydantic import BaseModel, Field
from typing import List, Optional

class PMFBYClaimRequest(BaseModel):
    crop_name: str
    area_acres: float
    damage_reason: str
    date_of_loss: str
    village_name: str
    district_name: str
    bank_account_linked: bool
    language: str = Field(default="english", description="Target language for the application text")

class PMFBYClaimResponse(BaseModel):
    scheme: str = "PMFBY"
    claim_summary: str
    application_text: str
    required_documents: List[str]
    submission_steps: List[str]
    confidence: float
