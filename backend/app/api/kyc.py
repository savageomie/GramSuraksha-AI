from fastapi import APIRouter, HTTPException, Depends
from app.schemas.kyc import KYCProfile, KYCStatusResponse
from app.services.kyc_service import save_kyc_profile, get_kyc_status
from app.api.deps import get_current_user_id

router = APIRouter()

@router.post("/profile", response_model=KYCStatusResponse)
async def update_kyc_profile(
    profile: KYCProfile,
    user_id: str = Depends(get_current_user_id)
):
    """
    Create or update the user's Insurance Profile (KYC).
    """
    return save_kyc_profile(profile, user_id=user_id)

@router.get("/status", response_model=KYCStatusResponse)
async def get_kyc_profile_status(
    user_id: str = Depends(get_current_user_id)
):
    """
    Get the current status of the user's profile.
    """
    return get_kyc_status(user_id=user_id)
