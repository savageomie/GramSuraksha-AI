import os
import shutil
import sys

try:
    import imageio_ffmpeg
    src_path = imageio_ffmpeg.get_ffmpeg_exe()
    
    # Destination: Current Working Directory (backend/)
    cwd = os.getcwd()
    dst_path = os.path.join(cwd, "ffmpeg.exe")
    
    print(f"Checking for ffmpeg...")
    print(f"Source: {src_path}")
    print(f"Destination: {dst_path}")
    
    if os.path.exists(dst_path):
        print("✅ ffmpeg.exe already exists in backend directory.")
    else:
        print("Copying ffmpeg.exe...")
        shutil.copy2(src_path, dst_path)
        print("✅ Copied ffmpeg.exe to backend directory.")

    # Verification
    if os.path.exists(dst_path):
        print("Success! ffmpeg is ready.")
    else:
        print("❌ Error: Copy failed.")

except ImportError:
    print("❌ Error: imageio-ffmpeg not installed. Run: pip install imageio-ffmpeg")
except Exception as e:
    print(f"❌ Error: {e}")
