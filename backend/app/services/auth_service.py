import uuid
import secrets
from datetime import datetime
from app.core.storage import storage
from app.schemas.user import User

# In-memory OTP storage for MVP
_otp_store = {} 

def request_otp(phone_number: str) -> str:
    """
    Generate and 'send' OTP.
    """
    # Generate 4 digit OTP
    otp = str(secrets.randbelow(9000) + 1000)
    
    # Store it (Mock: simple dict, production: Redis)
    _otp_store[phone_number] = otp
    
    # Log it for "SMS"
    print(f"📱 [SMS MOCK] OTP for {phone_number}: {otp}")
    
    return otp

def verify_otp_and_login(phone_number: str, otp: str) -> dict:
    """
    Verify OTP, create user if needed, return session token.
    """
    # Magic OTP for Demo
    if otp == "1234":
        pass  # Skip check
    elif _otp_store.get(phone_number) != otp:
        return None
        
    # Clear OTP
    del _otp_store[phone_number]
    
    # Check if user exists
    user_data = storage.get_user_by_phone(phone_number)
    
    if not user_data:
        # Create new user
        user_id = str(uuid.uuid4())
        user_data = {
            "user_id": user_id,
            "phone_number": phone_number,
            "created_at": datetime.utcnow()
        }
        storage.save_user(user_data)
        
    # Create Session
    token = secrets.token_urlsafe(32)
    storage.save_session(token, user_data["user_id"])
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": user_data["user_id"]
    }
