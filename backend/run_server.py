import uvicorn
import os
import sys

# Ensure backend dir is in path
sys.path.append(os.getcwd())

if __name__ == "__main__":
    print("🚀 Starting Server Programmatically...")
    try:
        from app.main import app
        print("✅ App Import Successful!")
        uvicorn.run(app, host="127.0.0.1", port=8000)
    except Exception as e:
        print(f"❌ critical startup error: {e}")
        import traceback
        traceback.print_exc()
