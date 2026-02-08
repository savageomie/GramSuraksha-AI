from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.ai_service import get_chat_response

router = APIRouter(
    prefix="/chat",
    tags=["chat"]
)

@router.post("/", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Chat endpoint for GramSuraksha AI.
    Inputs: message, language
    Output: AI generated reply, intent, confidence
    """
    if not request.message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    response = get_chat_response(request.message, request.language)
    return response
