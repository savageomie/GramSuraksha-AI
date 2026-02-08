from app.core.storage import storage
from app.schemas.survey_schema import SurveyPrefillResponse, SkippedQuestion

def get_survey_prefill(user_id: str = "current_user") -> SurveyPrefillResponse:
    """
    Generates pre-fill data and skipped questions based on KYC profile.
    """
    profile_data = storage.get_profile(user_id)
    
    prefilled = {}
    skipped = []

    if not profile_data:
        return SurveyPrefillResponse(prefilled_fields={}, skipped_questions=[])

    # --- 1. Map KYC Data to Survey Fields ---
    
    # Occupation
    if "occupation" in profile_data:
        occ = profile_data["occupation"].lower()
        if "farm" in occ: 
            prefilled["occupation"] = "Farmer"
        elif "shop" in occ or "business" in occ:
            prefilled["occupation"] = "Shopkeeper"
        elif "labor" in occ or "worker" in occ:
            prefilled["occupation"] = "Labor"
        else:
            prefilled["occupation"] = "Other"

    # --- 2. Logic Rules for Skipping ---

    # Rule: If NOT Farmer, skip Land Size and Livestock
    if prefilled.get("occupation") != "Farmer":
        skipped.append(SkippedQuestion(
            question_id="land_size", 
            reason="Not applicable for non-farming occupation"
        ))
        skipped.append(SkippedQuestion(
            question_id="livestock", 
            reason="Not applicable for non-farming occupation"
        ))

    # Rule: If Bank Details exist, user is financially included
    # (Example logic: maybe we skip a question about 'Do you have a bank account?')
    # For now, just logging it as a signal
    
    return SurveyPrefillResponse(
        prefilled_fields=prefilled,
        skipped_questions=skipped
    )
