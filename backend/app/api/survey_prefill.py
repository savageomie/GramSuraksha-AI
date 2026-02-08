from fastapi import APIRouter, Depends
from app.schemas.survey_schema import SurveyPrefillResponse
from app.services.survey_prefill_service import get_survey_prefill
from app.api.deps import get_current_user_id

router = APIRouter()

@router.get("/prefill", response_model=SurveyPrefillResponse)
async def get_survey_prefill_data(
    user_id: str = Depends(get_current_user_id)
):
    """
    Get pre-filled data and skipped questions based on user's KYC profile.
    """
    return get_survey_prefill(user_id=user_id)
