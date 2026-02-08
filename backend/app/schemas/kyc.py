from pydantic import BaseModel, Field, validator
from typing import Optional, List

# --- Address Model ---
class Address(BaseModel):
    village: str = Field(..., min_length=1, description="Village Name")
    district: str = Field(..., min_length=1, description="District Name")
    state: str = Field(..., min_length=1, description="State Name")
    pincode: str = Field(..., pattern=r"^\d{6}$", description="6 digit Pincode")

# --- Bank Model ---
class BankDetails(BaseModel):
    account_last4: str = Field(..., pattern=r"^\d{4}$", description="Last 4 digits of Account Number")
    ifsc: str = Field(..., min_length=11, max_length=11, pattern=r"^[A-Z]{4}0[A-Z0-9]{6}$", description="11 char IFSC Code")

# --- Main KYC Profile Model ---
class KYCProfile(BaseModel):
    full_name: str = Field(..., min_length=2, description="Full Name as per ID")
    aadhaar_last4: str = Field(..., pattern=r"^\d{4}$", description="Last 4 digits of Aadhaar")
    phone: str = Field(..., pattern=r"^[6-9]\d{9}$", description="10 digit India Mobile Number")
    age: int = Field(..., ge=18, le=100, description="Age (must be 18+)")
    address: Address
    occupation: str = Field(..., min_length=2)
    bank: Optional[BankDetails] = None # Optional usually, but prompt implied structure. Making Optional for progressive filling or strict? Prompt says "Collect minimum... once". Let's keep it required as per JSON model in prompt, but maybe allow partial updates? Prompt JSON has empty strings. Pydantic doesn't like empty strings for required fields. Let's make sub-models required but fields standard.
    consent: bool = Field(..., description="User consent for insurance usage")

    @validator('consent')
    def must_consent(cls, v):
        if not v:
            raise ValueError('Consent is required to proceed')
        return v

# --- Response Models ---
class KYCStatusResponse(BaseModel):
    completed: bool
    missing_fields: List[str]
    profile_strength: str # "basic" | "strong"
    data: Optional[KYCProfile] = None
