from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import system, chat, survey
from app.api import policy, recommend, kyc, survey_prefill, auth, pmfby_claim, test_voice, voice_chat, claims

app = FastAPI(
    title="GramSuraksha AI Backend",
    description="Backend for GramSuraksha AI - Rural Insurance Assistant",
    version="0.1.0"
)

# --- FFmpeg Configuration (Essential for Local Whisper) ---
import os
try:
    # 1. Check local directory (most robust)
    cwd = os.getcwd()
    local_ffmpeg = os.path.join(cwd, "ffmpeg.exe")
    if os.path.exists(local_ffmpeg):
        os.environ["PATH"] = cwd + os.pathsep + os.environ["PATH"]
        print(f"🎬 [BACKEND] Using Local FFmpeg: {local_ffmpeg}")
    else:
        # 2. Fallback to imageio-ffmpeg
        import imageio_ffmpeg
        ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
        ffmpeg_dir = os.path.dirname(ffmpeg_path)
        os.environ["PATH"] = ffmpeg_dir + os.pathsep + os.environ["PATH"]
        print(f"🎬 [BACKEND] Using imageio-ffmpeg: {ffmpeg_dir}")
except Exception as e:
    print(f"⚠️ [BACKEND] FFmpeg Config Error: {e}")
# --------------------------------------------------------

# CORS Configuration
origins = [
    "http://localhost:5173",  # Vite default
    "http://localhost:3000",  # React default
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(system.router)
app.include_router(chat.router)
app.include_router(survey.router)
app.include_router(policy.router)
app.include_router(recommend.router)
app.include_router(test_voice.router, prefix="/test", tags=["Test Voice"])

# --- Voice Config ---
# 1. New Stable: /voice/chat
app.include_router(voice_chat.router, prefix="/voice", tags=["Voice Chat"]) 

# 2. Legacy Support: /ai/voice 
# We mount voice_chat router at /ai, and it has a /voice route internally.
app.include_router(voice_chat.router, prefix="/ai", tags=["Voice Legacy"]) 
# --------------------

app.include_router(kyc.router, prefix="/kyc", tags=["KYC Assistant"])
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(claims.router, prefix="/claims", tags=["Guided Claims"])
# app.include_router(pmfby_claim.router, prefix="/pmfby", tags=["PMFBY Claims"]) # Deprecated/Reference

@app.get("/")
async def root():
    """
    Root endpoint to verify API is running.
    """
    return {"message": "Welcome to GramSuraksha AI Backend"}

@app.get("/health")
async def health():
    """
    Direct health check for convenience.
    """
    return {"status": "ok"}
