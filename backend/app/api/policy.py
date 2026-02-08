from fastapi import APIRouter, UploadFile, File, Form, HTTPException, status
from typing import Optional
import logging
from app.schemas.policy_summary import PolicySummaryResponse
from app.services.pdf_loader import extract_text_from_pdf
from app.services.chunker import chunk_text
from app.services.summarizer import summarize_chunks
from app.services.consolidator import consolidate_summaries
from app.services.tts_service import generate_audio_stream
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

router = APIRouter(prefix="/policy", tags=["Policy Analysis"])

logger = logging.getLogger(__name__)

@router.post("/simplify", response_model=PolicySummaryResponse)
async def summarize_policy(file: UploadFile = File(...), language: str = Form("en")):
    """
    Upload a PDF policy document and get a structured AI summary.
    """
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF files are accepted."
        )
    
    try:
        # 1. Read File
        content = await file.read()
        if not content:
             raise HTTPException(status_code=400, detail="Empty file uploaded.")

        # 2. Extract Text
        logger.info(f"Extracting text from {file.filename}...")
        text = extract_text_from_pdf(content)
        if not text.strip():
             raise HTTPException(status_code=400, detail="Could not extract text from PDF. It might be scanned or empty.")

        # 3. Chunk Text
        logger.info("Chunking text...")
        chunks = chunk_text(text)
        logger.info(f"Generated {len(chunks)} chunks.")

        # 4. Summarize Chunks (Parallel)
        logger.info("Summarizing chunks with Grok...")
        chunk_summaries = await summarize_chunks(chunks)

        # 5. Consolidate
        logger.info(f"Consolidating summaries in language: {language}...")
        final_summary = await consolidate_summaries(chunk_summaries, language)
        
        return final_summary

    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Unexpected error processing policy: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class AudioRequest(BaseModel):
    text: str
    language: str = "en"

@router.post("/audio")
async def generate_policy_audio(request: AudioRequest):
    """
    Generate MP3 audio for the given text and language.
    """
    try:
        audio_stream = await generate_audio_stream(request.text, request.language)
        
        return StreamingResponse(
            audio_stream, 
            media_type="audio/mpeg",
            headers={"Content-Disposition": "inline; filename=summary.mp3"}
        )
    except Exception as e:
        logger.error(f"Audio generation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate audio")
