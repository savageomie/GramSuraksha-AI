import logging

logger = logging.getLogger(__name__)

def normalize_survey_data(data: dict) -> dict:
    """
    Converts raw survey answers into semantic descriptors for better AI reasoning.
    Does NOT assign numeric scores.
    """
    normalized = data.copy()

    # income_range normalization
    income = data.get("income_range", "")
    if "10,000" in income and "20,000" in income:
        normalized["semantic_income"] = "low_to_lower_middle_income"
    elif "less" in income.lower():
        normalized["semantic_income"] = "low_income_vulnerable"
    elif "20,000" in income or "high" in income.lower():
        normalized["semantic_income"] = "middle_income_or_higher"
    else:
        normalized["semantic_income"] = "unspecified_income"

    # hospital_visits normalization
    visits = data.get("hospital_visits", "")
    if "Occasionally" in visits:
        normalized["semantic_health_risk"] = "moderate_health_issue_frequency"
    elif "Frequent" in visits:
        normalized["semantic_health_risk"] = "high_health_issue_frequency"
    elif "Rarely" in visits or "Never" in visits:
        normalized["semantic_health_risk"] = "low_known_health_issues"
    else:
        normalized["semantic_health_risk"] = "unknown_health_risk"

    # land_size normalization
    land = data.get("land_size", "")
    if "Small" in land:
         normalized["semantic_asset_base"] = "small_landholder_limited_buffer"
    elif "Large" in land:
         normalized["semantic_asset_base"] = "large_landholder_better_resilience"
    elif "None" in land:
         normalized["semantic_asset_base"] = "landless_laborer_high_vulnerability"
    else:
         normalized["semantic_asset_base"] = "unknown_asset_base"

    # loan_burden normalization
    loan = data.get("loan_burden", "")
    if "High" in loan:
        normalized["semantic_financial_stress"] = "critical_debt_stress"
    elif "Low" in loan:
        normalized["semantic_financial_stress"] = "manageable_debt"
    elif "None" in loan:
        normalized["semantic_financial_stress"] = "debt_free"
    else:
        normalized["semantic_financial_stress"] = "unknown_debt_status"

    return normalized
