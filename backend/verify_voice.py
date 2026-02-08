import requests
import os
import json

# Configuration
BASE_URL = "http://localhost:8000"
AUDIO_FILE = "test_audio.wav"

def test_endpoint(endpoint_name, url, file_path):
    print(f"\nTesting {endpoint_name} ({url})...")
    
    if not os.path.exists(file_path):
        print(f"❌ Error: Test file '{file_path}' not found.")
        return

    try:
        with open(file_path, 'rb') as f:
            files = {'file': (file_path, f, 'audio/wav')}
            # Optional: Add language hint if testing Hindi/Marathi
            data = {'language': 'en'} 
            
            response = requests.post(url, files=files, data=data)
            
        if response.status_code == 200:
            print("✅ Success!")
            print(json.dumps(response.json(), indent=2, ensure_ascii=False))
        else:
            print(f"❌ Failed (Status {response.status_code}):")
            print(response.text)
            
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to backend. Is it running?")
        print("   Run: uvicorn app.main:app --reload")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print(f"🔍 Verifying Voice API...")
    
    # 1. Test New Endpoint
    test_endpoint("Stable Endpoint", f"{BASE_URL}/voice/chat", AUDIO_FILE)
    
    # 2. Test Legacy Endpoint (Refactored)
    test_endpoint("Legacy Endpoint", f"{BASE_URL}/ai/voice", AUDIO_FILE)
