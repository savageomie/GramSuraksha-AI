from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from app.core.storage import storage

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/verify-otp") # Minimal config

async def get_current_user_id(token: str = Depends(oauth2_scheme)) -> str:
    user_id = storage.get_user_from_token(token)
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user_id
