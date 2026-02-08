from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from app.models.user import User
from app.core.storage import storage  # Assuming we have a storage utility or we mock it here

router = APIRouter()

# Mock In-Memory Database for Users (since we are stateless for now or using file storage)
# In a real app, this would be a DB.
# We will leverage the existing 'storage' module if it exists, roughly.
# But for now, let's keep a simple in-memory dict for the active session or simple file persistence.

class OTPRequest(BaseModel):
    phone_number: str

class OTPVerify(BaseModel):
    phone_number: str
    otp: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    is_new_user: bool

@router.post("/request-otp")
async def request_otp(request: OTPRequest):
    """
    Mock OTP Request. Always succeeds for valid numbers.
    """
    # In real app: Generate OTP, save to Redis, send via SMS
    print(f"🔑 [MOCK AUTH] OTP requested for {request.phone_number}. Sending '1234'")
    return {"message": "OTP sent successfully"}

@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(request: OTPVerify):
    """
    Mock OTP Verify. Accepts '1234' or any 4 digit code for demo.
    """
    # In real app: Verify against Redis
    if len(request.otp) != 4:
         raise HTTPException(status_code=400, detail="Invalid OTP")
         
    user_id = request.phone_number
    
    # Try to load existing user
    user_data = storage.get_profile(user_id)
    
    is_new = False
    if not user_data:
        is_new = True
        # Create user profile
        new_user = User(
            id=user_id,
            phone=request.phone_number
        )
        storage.save_profile(user_id, new_user.dict())
    
    # Generate mock token
    token = f"mock-token-{user_id}"
    storage.save_session(token, user_id)
    
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user_id=user_id,
        is_new_user=is_new
    )

@router.get("/me", response_model=User)
async def get_current_user(user_id: str):
    """
    Get current user profile.
    For simplicity in this mock, valid user_id is passed as query param 
    or we'd parse the bearer token.
    """
    data = storage.get_profile(user_id)
    if not data:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**data)
