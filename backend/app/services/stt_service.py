import whisper
import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Global model variable
_model = None

def get_model():
    """Lazy load Whisper model"""
    global _model
    if _model is None:
        logger.info("Loading Whisper 'medium' model for superior Hindi/Marathi accuracy...")
        # 'medium' is significantly better for Indian languages than 'base' or 'small'
        _model = whisper.load_model("medium")
        logger.info("Whisper 'medium' model loaded.")
    return _model

def transcribe_audio_file(file_path: str, language: Optional[str] = None) -> dict:
    """
    Detailed Speech-to-Text function.
    Returns dict with text, language, and debug info.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Audio file not found: {file_path}")
        
    logger.info(f"🎤 [STT] Transcribing: {file_path} | Hint Lang: {language}")
    
    try:
        model = get_model()
        
        # Extended prompt with specific Marathi/Hindi keywords and Devanagari script
        # This biases the model to prefer these tokens.
        prompt = (
            "Namaste, Gram Suraksha, विमा, दावा, पिक विमा, शेतकरी, "
            "Yojana, Aadhaar, Pan Card, Satbara, 7/12, Insurance, Claim, Policy."
            "The audio is likely in Marathi or Hindi about rural insurance."
        )
        
        # Configure transcription options
        options = {
            "fp16": False,
            "condition_on_previous_text": False,
            "initial_prompt": prompt
        }
        
        # If language is reliable (not 'en' or None), force it.
        # Use 'hi' for Hindi, 'mr' for Marathi.
        if language and language.lower() in ['hi', 'mr', 'hi-in', 'mr-in']:
            iso_lang = language.split('-')[0].lower() # 'hi-IN' -> 'hi'
            options["language"] = iso_lang
            logger.info(f"forcing language to: {iso_lang}")

        result = model.transcribe(file_path, **options)
        
        text = result.get("text", "").strip()
        detected_language = result.get("language", "unknown")
        segments = result.get("segments", [])
        
        # Create debug info
        info = {
            "text": text,
            "language": detected_language,
            "segment_count": len(segments),
            "segments": [
                {
                    "id": s.get("id"),
                    "start": s.get("start"),
                    "end": s.get("end"),
                    "text": s.get("text"),
                    "avg_logprob": s.get("avg_logprob"),
                    "no_speech_prob": s.get("no_speech_prob")
                } for s in segments[:5] 
            ]
        }
        
        logger.info(f"🎤 [STT] Success. Detected: {detected_language}, Text len: {len(text)}")
        return info
        
    except Exception as e:
        logger.error(f"STT Error: {e}")
        raise e
