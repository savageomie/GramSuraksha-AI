from datetime import datetime

def normalize_claim_input(data: dict) -> dict:
    """
    Cleans and standardizes claim input data.
    """
    normalized = data.copy()
    
    # Capitalize names
    if "crop_name" in normalized:
        normalized["crop_name"] = normalized["crop_name"].title()
    
    if "village_name" in normalized:
        normalized["village_name"] = normalized["village_name"].title()
        
    if "district_name" in normalized:
        normalized["district_name"] = normalized["district_name"].title()
        
    # Validate/Format Date (Simple check)
    if "date_of_loss" in normalized:
        try:
            # Try parsing to ensure valid date, then keep as string
            # Assuming input might be YYYY-MM-DD or similar
            date_obj = datetime.strptime(normalized["date_of_loss"], "%Y-%m-%d")
            normalized["date_of_loss"] = date_obj.strftime("%Y-%m-%d")
        except ValueError:
            # If parsing fails, leave as is, LLM might handle or warn later
            pass
            
    return normalized
