from app.schemas.kyc import KYCProfile, KYCStatusResponse
from app.core.storage import storage

def calculate_profile_strength(profile: KYCProfile) -> str:
    """
    Simple rule-based scoring.
    """
    score = 0
    if profile.aadhaar_last4: score += 1
    if profile.phone: score += 1
    if profile.address.pincode: score += 1
    if profile.bank and profile.bank.account_last4: score += 1
    
    return "strong" if score >= 4 else "basic"

def get_kyc_status(user_id: str = "current_user") -> KYCStatusResponse:
    data = storage.get_profile(user_id)
    
    if not data:
        return KYCStatusResponse(
            completed=False,
            missing_fields=["all"],
            profile_strength="none",
            data=None
        )
    
    # Re-validate with model
    try:
        profile = KYCProfile(**data)
        strength = calculate_profile_strength(profile)
        
        return KYCStatusResponse(
            completed=True,
            missing_fields=[],
            profile_strength=strength,
            data=profile
        )
    except Exception as e:
        return KYCStatusResponse(
            completed=False,
            missing_fields=["invalid_data"],
            profile_strength="error",
            data=None
        )

def save_kyc_profile(profile: KYCProfile, user_id: str = "current_user") -> KYCStatusResponse:
    # Save as dict
    storage.save_profile(user_id, profile.model_dump())
    
    return KYCStatusResponse(
        completed=True,
        missing_fields=[],
        profile_strength=calculate_profile_strength(profile),
        data=profile
    )
