import asyncio
import os
import sys

# Ensure backend dir is in path
sys.path.append(os.getcwd())

from dotenv import load_dotenv
load_dotenv()

from app.schemas.pmfby_claim import PMFBYClaimRequest
from app.services.pmfby_claim_engine import generate_claim_packet

async def main():
    print("🌾 Testing PMFBY Claim Engine...")
    
    # Mock Request
    req = PMFBYClaimRequest(
        crop_name="cotton",
        area_acres=2.5,
        damage_reason="Heavy Unseasonal Rain",
        date_of_loss="2024-06-15",
        village_name="Rampur",
        district_name="Amravati",
        bank_account_linked=True,
        language="marathi"
    )
    
    try:
        response = await generate_claim_packet(req)
        print("\n✅ Success! Response Packet:\n")
        print(f"Summary: {response.claim_summary}\n")
        print(f"Docs: {response.required_documents}\n")
        print(f"App Text Preview: {response.application_text[:100]}...\n")
        print(f"Confidence: {response.confidence}")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
