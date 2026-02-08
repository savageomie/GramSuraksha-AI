# This service is primarily valid as a logical separation, 
# but currently relies on Whisper's internal detection.
# We can add fallback logic or intent-level language mapping here.

def get_language_name(lang_code: str) -> str:
    """
    Maps ISO language codes to full names for Grok prompts.
    """
    mapping = {
        "hi": "Hindi",
        "mr": "Marathi",
        "en": "English",
        "gu": "Gujarati",
        "bn": "Bengali",
        "ta": "Tamil",
        "te": "Telugu",
        "kn": "Kannada",
        "ml": "Malayalam",
        "pa": "Punjabi"
    }
    return mapping.get(lang_code.lower(), "English") # Default to English
