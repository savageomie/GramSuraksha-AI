import whisper
import logging
import asyncio
from typing import Tuple, Optional
from functools import partial

logger = logging.getLogger(__name__)

class WhisperService:
    _model = None

    @classmethod
    def get_model(cls):
        if cls._model is None:
            logger.info("Loading Whisper 'base' model...")
            cls._model = whisper.load_model("base")
            logger.info("Whisper model loaded.")
        return cls._model

    @staticmethod
    def _transcribe_sync(file_path: str, language: Optional[str] = None) -> Tuple[str, str, float]:
        """
        Blocking transcription call.
        """
        model = WhisperService.get_model()
        
        # Configuration
        # If language is 'hi' or 'mr', pass it. If None, Whisper detects.
        # temperature=0.0 makes it deterministic (greedy decoding).
        
        args = {
            "task": "transcribe",
            "temperature": 0.0,
            "fp16": False # CPU safe
        }
        
        if language:
            args["language"] = language
            
        logger.info(f"Starting Whisper transcription for {file_path} with args={args}")
        
        # model.transcribe handles loading/padding internally if given a path
        result = model.transcribe(file_path, **args)
        
        text = result.get("text", "").strip()
        detected_language = result.get("language", "en")
        
        # Calculate confidence
        # result['segments'] contains 'avg_logprob'. 
        # Convert logprob to probability: e^logprob.
        # We can take the average of segments or just the first widely available metric.
        # A simple proxy is the average probability of the segments.
        
        segments = result.get("segments", [])
        if segments:
             import math
             avg_logprob = sum(s.get("avg_logprob", -1.0) for s in segments) / len(segments)
             confidence = math.exp(avg_logprob)
        else:
             confidence = 0.0

        logger.info(f"Transcription complete. Language: {detected_language}, Confidence: {confidence:.2f}")
        return text, detected_language, confidence

    @staticmethod
    async def transcribe(file_path: str, language: Optional[str] = None) -> Tuple[str, str, float]:
        """
        Async wrapper for transcription.
        """
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(
            None, 
            partial(WhisperService._transcribe_sync, file_path, language)
        )
