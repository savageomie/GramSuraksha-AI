from fastapi import APIRouter, Depends, HTTPException
from app.schemas.pmfby_claim import PMFBYClaimRequest, PMFBYClaimResponse
from app.services.pmfby_claim_engine import generate_claim_packet
from app.api.deps import get_current_user_id

router = APIRouter(
    tags=["pmfby"]
)

@router.post("/assist", response_model=PMFBYClaimResponse)
async def assist_claim(
    request: PMFBYClaimRequest,
    user_id: str = Depends(get_current_user_id)
):
    """
    Generates a complete PMFBY claim packet based on farmer's input.
    """
    try:
        return await generate_claim_packet(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    


    Ashish Kord 
    Avinash Kshirsagar
