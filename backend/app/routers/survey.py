from fastapi import APIRouter, HTTPException
from app.schemas.survey_schema import SurveyRequest, SurveyResponse
from app.services.ai_service import get_insurance_recommendations

router = APIRouter(
    prefix="/survey",
    tags=["survey"]
)

@router.post("/recommend", response_model=SurveyResponse)
async def recommend_endpoint(request: SurveyRequest):
    """
    Endpoint to analyze survey data and provide recommendations.
    """
    try:
        response = get_insurance_recommendations(request)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
