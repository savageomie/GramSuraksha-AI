from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.policy_service import analyze_policy_upload, PolicyAnalysis

router = APIRouter(
    prefix="/policy",
    tags=["policy"]
)

@router.post("/simplify", response_model=PolicyAnalysis)
async def simplify_policy(file: UploadFile = File(...)):
    """
    Endpoint to upload a PDF and get a simplified analysis.
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    try:
        contents = await file.read()
        analysis = await analyze_policy_upload(contents)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
