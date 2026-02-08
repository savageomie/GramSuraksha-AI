from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
import shutil
import os
import tempfile
import logging
from app.services.stt_service import transcribe_audio_file
from app.services.chat_service import ChatService
from app.schemas.voice import VoiceResponse

router = APIRouter()
logger = logging.getLogger(__name__)

async def process_voice_flow(file: UploadFile, language: Optional[str] = None) -> VoiceResponse:
    """Core logic for voice processing"""
    temp_path = None
    try:
        # ... save file ...
        suffix = os.path.splitext(file.filename)[1] or ".tmp"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            temp_path = tmp.name

        # 2. Transcribe (STT)
        # Returns: {text, language, ...}
        # Pass the hint language to the STT service
        stt_result = transcribe_audio_file(temp_path, language=language)
        transcript = stt_result["text"]
        detected_language = stt_result["language"]
        
        # ... rest of logic ...
        
        # 4. AI Reasoning (LLM)
        # Use detected language or forced language? Usually detected is better for downstream unless we trust user implicitly.
        # But for 'chat_service', let's pass detected_language as it matches the transcript.
        ai_result = await ChatService.get_response(transcript, detected_language)
        
        return VoiceResponse(
            transcript=transcript,
            language=detected_language,
            intent=ai_result["intent"],
            ai_response=ai_result["ai_response"],
            confidence=0.9 
        )

    except Exception as e:
        logger.error(f"Voice Flow Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        if temp_path and os.path.exists(temp_path):
            try: os.remove(temp_path)
            except: pass

# --- Endpoints ---

@router.post("/chat", response_model=VoiceResponse)
async def voice_chat_stable(
    file: UploadFile = File(...), 
    language: Optional[str] = Form(None)
):
    """New Stable Endpoint: /voice/chat"""
    return await process_voice_flow(file, language)

@router.post("/voice", response_model=VoiceResponse)
async def voice_chat_legacy(file: UploadFile = File(...)):
    """Legacy Endpoint: /ai/voice (Matches when mounted at /ai)"""
    return await process_voice_flow(file)
