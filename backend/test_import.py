import sys
import os

# Add backend directory to sys.path
sys.path.append(os.getcwd())

print("Attempting to import app.schemas.survey...")
try:
    from app.schemas.survey import SurveyPrefillResponse
    print("✅ Import Successful!")
except ImportError as e:
    print(f"❌ ImportError: {e}")
except Exception as e:
    print(f"❌ Other Error: {e}")
