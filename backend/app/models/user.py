from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from app.schemas.kyc import KYCProfile

class User(BaseModel):
    id: str = Field(..., description="Unique User ID (Phone Number)")
    phone: str = Field(..., description="User's Phone Number")
    language: str = Field("en", description="Preferred Language")
    kyc_profile: Optional[KYCProfile] = None
    survey_data: Optional[Dict[str, Any]] = None
    
    # In-memory storage for claims (since we don't have a DB yet)
    claims: List[str] = [] 
