import os
import subprocess
import logging
import tempfile
import uuid

logger = logging.getLogger(__name__)

class AudioPreprocessor:
    @staticmethod
    def process_audio(input_path: str) -> str:
        """
        Converts audio to 16kHz, Mono, WAV, and trims silence.
        Returns the path to the processed file.
        Using ffmpeg via subprocess.
        """
        try:
            # Generate a temp output path
            directory = os.path.dirname(input_path)
            output_filename = f"processed_{uuid.uuid4().hex}.wav"
            output_path = os.path.join(directory, output_filename)

            # ffmpeg command
            # -y: Overwrite output
            # -i: Input
            # -ac 1: Mono
            # -ar 16000: Sample rate 16kHz
            # -af silenceremove...: Remove silence
            #   stop_periods=-1: remove all silence periods? No, usually start and end. 
            #   Let's use start_periods=1:stop_periods=1 to trim start/end.
            #   Or just standard silenceremove=stop_periods=-1:stop_duration=1:stop_threshold=-30dB?
            #   Simple robust config: -af silenceremove=start_periods=1:start_duration=0:start_threshold=-30dB
            #   (Removing silence from start)
            
            # User goal: "Trim silence before transcription"
            command = [
                "ffmpeg",
                "-y",
                "-i", input_path,
                "-ac", "1",
                "-ar", "16000",
                "-af", "silenceremove=start_periods=1:start_duration=0.1:start_threshold=-40dB", 
                output_path
            ]
            
            logger.info(f"Preprocessing audio: {input_path} -> {output_path}")
            
            # Run ffmpeg
            result = subprocess.run(
                command, 
                stdout=subprocess.PIPE, 
                stderr=subprocess.PIPE,
                check=True
            )
            
            # Verify output exists and has size
            if not os.path.exists(output_path) or os.path.getsize(output_path) == 0:
                raise ValueError("FFmpeg produced empty file")
                
            return output_path

        except subprocess.CalledProcessError as e:
            logger.error(f"FFmpeg error: {e.stderr.decode()}")
            raise ValueError(f"Audio processing failed: {e.stderr.decode()}")
        except Exception as e:
            logger.error(f"Audio preprocessing error: {str(e)}")
            raise e
