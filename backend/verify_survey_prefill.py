from app.services.kyc_service import save_kyc_profile
from app.services.survey_prefill_service import get_survey_prefill
from app.schemas.kyc import KYCProfile, Address, BankDetails

def test_survey_prefill():
    print("--- Testing Survey Auto-Fill Logic ---")

    # --- Test Case 1: Farmer ---
    print("\n1. Testing 'Farmer' Profile...")
    farmer_profile = KYCProfile(
        full_name="Ramesh Farmer",
        aadhaar_last4="1111",
        phone="9876543210",
        age=40,
        address=Address(village="V", district="D", state="S", pincode="123456"),
        occupation="Farmer",
        consent=True
    )
    save_kyc_profile(farmer_profile, user_id="test_farmer")
    
    result = get_survey_prefill(user_id="test_farmer")
    print(f"Prefilled: {result.prefilled_fields}")
    print(f"Skipped: {[s.question_id for s in result.skipped_questions]}")
    
    assert result.prefilled_fields.get("occupation") == "Farmer"
    assert "land_size" not in [s.question_id for s in result.skipped_questions]
    print("✅ SUCCESS: Farmer profile kept Land Size.")

    # --- Test Case 2: Shopkeeper ---
    print("\n2. Testing 'Shopkeeper' Profile...")
    shop_profile = KYCProfile(
        full_name="Suresh Shopkeeper",
        aadhaar_last4="2222",
        phone="9876543211",
        age=35,
        address=Address(village="V", district="D", state="S", pincode="123456"),
        occupation="Shopkeeper",
        consent=True
    )
    save_kyc_profile(shop_profile, user_id="test_shop")
    
    result = get_survey_prefill(user_id="test_shop")
    print(f"Prefilled: {result.prefilled_fields}")
    print(f"Skipped: {[s.question_id for s in result.skipped_questions]}")
    
    assert result.prefilled_fields.get("occupation") == "Shopkeeper"
    assert "land_size" in [s.question_id for s in result.skipped_questions]
    print("✅ SUCCESS: Shopkeeper profile skipped Land Size.")

if __name__ == "__main__":
    test_survey_prefill()
