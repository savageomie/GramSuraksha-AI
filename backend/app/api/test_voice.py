from fastapi import APIRouter, UploadFile, File, HTTPException
import shutil
import os
import tempfile
import logging
from app.services.stt_service import transcribe_audio_file

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/voice", response_model=dict)
async def test_voice_stt(file: UploadFile = File(...)):
    """
    Simple check: Recieve audio -> Return Text.
    No AI, no logic, just transcription.
    """
    logger.info(f"🎤 [TEST] Received file: {file.filename}")
    
    temp_path = None
    try:
        # Save file
        suffix = os.path.splitext(file.filename)[1] or ".tmp"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            temp_path = tmp.name
            
        print(f"🎤 [TEST] Saved to {temp_path}, Size: {os.path.getsize(temp_path)}")
        
        # Transcribe
        result = transcribe_audio_file(temp_path)
        
        return {
            "filename": file.filename,
            "transcript": result["text"],
            "language": result["language"],
            "debug": result,
            "status": "success" if result["text"] else "success_but_empty"
        }

    except Exception as e:
        logger.error(f"Test fail: {e}")
        return {
            "filename": file.filename,
            "transcript": "",
            "error": str(e),
            "status": "failed"
        }
    finally:
        if temp_path and os.path.exists(temp_path):
             try: os.remove(temp_path)
             except: pass
