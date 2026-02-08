from fastapi import APIRouter
from app.services.transliteration_service import transliterate_text
from pydantic import BaseModel

router = APIRouter(
    prefix="/system",
    tags=["system"]
)

class TransliterateRequest(BaseModel):
    text: str
    language: str

@router.get("/health")
async def health_check():
    """
    Health check endpoint to verify backend status.
    """
    return {"status": "ok", "message": "Backend is healthy"}

@router.post("/transliterate")
async def transliterate(request: TransliterateRequest):
    """
    Phonetically transliterates text to target language script.
    """
    result = await transliterate_text(request.text, request.language)
    return {"result": result}
