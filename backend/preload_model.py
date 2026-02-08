import whisper
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def preload():
    print("⏳ Starting download of Whisper 'medium' model...")
    print("   This may take a few minutes (approx 1.5 GB).")
    print("   Please do not close this window.")
    
    # This triggers the download and caches it in ~/.cache/whisper
    model = whisper.load_model("medium")
    
    print("✅ Model downloaded and cached successfully!")
    print("   You can now run the server without delay.")

if __name__ == "__main__":
    preload()
