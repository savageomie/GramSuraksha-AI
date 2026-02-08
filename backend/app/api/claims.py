from fastapi import APIRouter, HTTPException, Depends, Body
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.models.claim import Claim, ClaimStep
from app.models.user import User
from app.services.claim_guidance_engine import ClaimGuidanceEngine
from app.api.deps import get_current_user_id
from app.core.storage import storage
import uuid

router = APIRouter()

# --- Schemas ---
class StartClaimRequest(BaseModel):
    scheme_name: str = "PMFBY"
    language: str = "en"

class NextStepRequest(BaseModel):
    claim_id: str
    user_input: Optional[str] = None
    language: str = "en"
    step_data: Optional[Dict[str, Any]] = None

# --- Endpoints ---

@router.post("/start", response_model=Claim)
async def start_claim(
    request: StartClaimRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    Initialize a new guided claim session.
    """
    try:
        claim_id = str(uuid.uuid4())
        
        # Create initial claim object
        new_claim = Claim(
            claim_id=claim_id,
            user_id=user_id,
            scheme_name=request.scheme_name,
            current_step_id="init",
            steps_history=[]
        )
        
        # Get AI's first greeting/instruction
        initial_guidance = await ClaimGuidanceEngine.get_next_guidance(
            new_claim, 
            user_input="Start Claim", 
            language=request.language
        )
        
        # Update claim with first step
        new_claim.steps_history.append(initial_guidance)
        new_claim.current_step_id = initial_guidance.step_id
        
        # Persist using the new centralized storage
        storage.save_profile(f"claim_{claim_id}", new_claim.model_dump())
        
        return new_claim
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/next", response_model=ClaimStep)
async def next_claim_step(
    request: NextStepRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    Process user input and get the next guidance step from AI.
    """
    # 1. Retrieve Claim
    claim_data = storage.get_profile(f"claim_{request.claim_id}")
    if not claim_data:
        raise HTTPException(status_code=404, detail="Claim not found")
    
    claim = Claim(**claim_data)
    
    # Verify ownership
    if claim.user_id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    # 2. Get AI Guidance
    next_step = await ClaimGuidanceEngine.get_next_guidance(
        claim, 
        user_input=request.user_input, 
        language=request.language
    )
    
    # 3. Update State
    claim.steps_history.append(next_step)
    claim.current_step_id = next_step.step_id
    
    # 4. Save
    storage.save_profile(f"claim_{request.claim_id}", claim.model_dump())
    
    return next_step

@router.get("/{claim_id}", response_model=Claim)
async def get_claim_status(
    claim_id: str,
    user_id: str = Depends(get_current_user_id)
):
    claim_data = storage.get_profile(f"claim_{claim_id}")
    if not claim_data:
        raise HTTPException(status_code=404, detail="Claim not found")
    
    return Claim(**claim_data)
