from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse
import shutil
import os
import tempfile
import logging
from typing import Optional

from app.services.audio_preprocessor import AudioPreprocessor
from app.services.whisper_service import WhisperService
from app.services.chat_service import ChatService
from app.schemas.voice import VoiceResponse

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/voice", response_model=VoiceResponse)
async def handle_voice_interaction(
    file: UploadFile = File(...),
    language: Optional[str] = Form(None)
):
    """
    Refactored Legacy Voice Endpoint.
    Now uses robust AudioPreprocessor -> WhisperService -> ChatService pipeline.
    """
    logger.info(f"Received legacy voice request. File: {file.filename}")
    
    temp_path = None
    processed_path = None
    
    try:
        # 1. Validation
        suffix = os.path.splitext(file.filename)[1] or ".tmp"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            temp_path = tmp.name
            
        if os.path.getsize(temp_path) < 100:
             raise HTTPException(status_code=400, detail="Empty audio")

        # 2. Preprocess
        try:
            processed_path = AudioPreprocessor.process_audio(temp_path)
        except Exception as e:
            logger.warning(f"Preprocessing failed: {e}")
            processed_path = temp_path

        # 3. Transcribe
        transcript, detected_lang, confidence = await WhisperService.transcribe(processed_path, language)

        # 4. Logic/Confidence
        if not transcript.strip() or confidence < 0.4:
            # Return unclear response
            return VoiceResponse(
                transcript=transcript,
                language=detected_lang,
                intent="unclear",
                ai_response="I could not hear clearly. Please repeat.",
                confidence=confidence
            )

        # 5. AI Reasoning
        ai_result = await ChatService.get_response(transcript, detected_lang)
        
        return VoiceResponse(
            transcript=transcript,
            language=detected_lang,
            intent=ai_result.get("intent", "query"),
            ai_response=ai_result.get("ai_response", "Error generating response"),
            confidence=confidence
        )

    except Exception as e:
        logger.error(f"Legacy voice error: {e}")
        return JSONResponse(status_code=500, content={"detail": str(e)})
    finally:
        for p in [temp_path, processed_path]:
            if p and os.path.exists(p):
                try: os.remove(p)
                except: pass
