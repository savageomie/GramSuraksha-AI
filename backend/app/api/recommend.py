from fastapi import APIRouter, HTTPException, status
import logging
from app.schemas.recommendation import SurveyInput, RecommendationResponse
from app.services.survey_normalizer import normalize_survey_data
from app.services.recommendation_engine import get_insurance_recommendations
from app.services.confidence_estimator import estimate_confidence

router = APIRouter(prefix="/ai", tags=["Recommendation Engine"])

logger = logging.getLogger(__name__)

@router.post("/recommend", response_model=RecommendationResponse)
async def recommend_insurance(survey_data: SurveyInput):
    """
    Analyzes household survey data using AI to recommend suitable insurance plans.
    """
    try:
        # 1. Normalize Data
        raw_data = survey_data.dict()
        logger.info("Normalizing survey data...")
        normalized_data = normalize_survey_data(raw_data)
        
        # 2. AI Reasoning (Grok)
        logger.info("Requesting recommendations from Grok...")
        response = await get_insurance_recommendations(normalized_data)
        
        if not response.recommendations:
            logger.warning("No recommendations returned by AI.")
            return RecommendationResponse(recommendations=[])

        # 3. Confidence Estimation (Refinement)
        logger.info("Refining confidence scores...")
        refined_recommendations = estimate_confidence(response.recommendations, raw_data)
        
        return RecommendationResponse(recommendations=refined_recommendations)

    except Exception as e:
        logger.error(f"Error in recommendation pipeline: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Failed to generate recommendations."
        )
