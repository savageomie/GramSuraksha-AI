from app.services.auth_service import request_otp, verify_otp_and_login
from app.core.storage import storage

def test_auth_logic():
    print("--- Testing Auth Logic (Direct Service Call) ---")
    
    phone = "9876543210"
    
    # 1. Request OTP
    otp = request_otp(phone)
    print(f"✅ OTP Generated: {otp}")
    
    # 2. Verify (Success)
    token_data = verify_otp_and_login(phone, otp)
    assert token_data is not None
    assert "access_token" in token_data
    user_id = token_data["user_id"]
    print(f"✅ Login Successful. Token: {token_data['access_token'][:5]}... UserID: {user_id}")
    
    # 3. Verify User Persistence
    user = storage.get_user(user_id)
    assert user["phone_number"] == phone
    print("✅ User Persistence Verified")
    
    # 4. Verify Session Persistence
    stored_user_id = storage.get_user_from_token(token_data["access_token"])
    assert stored_user_id == user_id
    print("✅ Session Verified")

if __name__ == "__main__":
    test_auth_logic()
