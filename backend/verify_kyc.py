import requests
import json

BASE_URL = "http://localhost:8000"

def test_kyc_flow():
    print("--- Testing KYC API ---")

    # 1. Check Initial Status (Should be empty or existing)
    print("\n1. GET /kyc/status")
    try:
        res = requests.get(f"{BASE_URL}/kyc/status")
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.json()}")
    except Exception as e:
        print(f"Failed to connect: {e}")
        return

    # 2. Submit Valid Profile
    print("\n2. POST /kyc/profile (Valid Data)")
    payload = {
        "full_name": "Ramesh Kumar",
        "aadhaar_last4": "1234",
        "phone": "9876543210",
        "age": 35,
        "address": {
            "village": "Rampur",
            "district": "Pune",
            "state": "Maharashtra",
            "pincode": "411001"
        },
        "occupation": "Farmer",
        "bank": {
            "account_last4": "5678",
            "ifsc": "SBIN0001234"
        },
        "consent": True
    }
    
    res = requests.post(f"{BASE_URL}/kyc/profile", json=payload)
    print(f"Status Code: {res.status_code}")
    if res.status_code == 200:
        print(f"Response: {res.json()}")
    else:
        print(f"Error: {res.text}")

    # 3. Verify Persistence
    print("\n3. GET /kyc/status (After Save)")
    res = requests.get(f"{BASE_URL}/kyc/status")
    data = res.json()
    print(f"Completed: {data.get('completed')}")
    print(f"Strength: {data.get('profile_strength')}")
    
    if data.get('completed') and data.get('data', {}).get('full_name') == "Ramesh Kumar":
        print("✅ SUCCESS: Profile saved and retrieved.")
    else:
        print("❌ FAILURE: Profile not persisted correctly.")

    # 4. Test Validation (Invalid Phone)
    print("\n4. POST /kyc/profile (Invalid Data)")
    invalid_payload = payload.copy()
    invalid_payload['phone'] = "123" # Too short
    
    res = requests.post(f"{BASE_URL}/kyc/profile", json=invalid_payload)
    print(f"Status Code: {res.status_code} (Expected 422)")
    if res.status_code == 422:
        print("✅ SUCCESS: Validation rejected invalid phone.")
    else:
        print(f"❌ FAILURE: API accepted invalid data. {res.text}")

if __name__ == "__main__":
    test_kyc_flow()
