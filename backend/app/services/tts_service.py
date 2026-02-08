
from gtts import gTTS
import io
import logging

logger = logging.getLogger(__name__)

async def generate_audio_stream(text: str, language: str = 'en') -> io.BytesIO:
    """
    Generates an MP3 audio stream from text using Google Text-to-Speech (gTTS).
    
    Args:
        text (str): The text to convert to speech.
        language (str): The language code (e.g., 'en', 'hi', 'mr').
        
    Returns:
        io.BytesIO: In-memory binary stream of the MP3 audio.
    """
    try:
        if not text:
            raise ValueError("Text cannot be empty")

        # Create gTTS object
        tts = gTTS(text=text, lang=language, slow=False)
        
        # Write to in-memory file
        audio_stream = io.BytesIO()
        tts.write_to_fp(audio_stream)
        
        # Reset stream position to beginning
        audio_stream.seek(0)
        
        return audio_stream
        
    except Exception as e:
        logger.error(f"TTS generation failed: {e}")
        raise
