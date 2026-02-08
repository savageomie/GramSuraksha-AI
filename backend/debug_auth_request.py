import requests
import json

def debug_otp_request():
    url = "http://localhost:8000/auth/request-otp"
    payload = {"phone_number": "9999999999"}
    
    print(f"👉 Sending request to {url}...")
    try:
        res = requests.post(url, json=payload, timeout=5)
        print(f"✅ Status Code: {res.status_code}")
        print(f"📄 Response: {res.text}")
    except Exception as e:
        print(f"❌ Connection Failed: {e}")

if __name__ == "__main__":
    debug_otp_request()
