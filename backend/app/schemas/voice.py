from pydantic import BaseModel, Field

class VoiceResponse(BaseModel):
    transcript: str = Field(..., description="The text transcribed from audio")
    language: str = Field(..., description="Detected language code (en, hi, mr)")
    intent: str = Field(..., description="Identified user intent (query, greeting, etc.)")
    ai_response: str = Field(..., description="The AI's generated reply")
    confidence: float = Field(..., description="Reliability score of the transaction")
