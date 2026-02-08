from pydantic import BaseModel
from typing import Optional

class ChatRequest(BaseModel):
    message: str
    language: str  # "hi", "mr", "en"

class ChatResponse(BaseModel):
    reply: str
    intent: str
    confidence: float
