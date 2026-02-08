from typing import List, Dict

class SchemeContext:
    @staticmethod
    def get_pmfby_context() -> Dict:
        return {
            "name": "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            "description": "Comprehensive Crop Insurance Scheme",
            "eligibility": [
                "Must be a land-holding farmer (Owner or Tenant)",
                "Crop must be notified for the area",
                "Application must be within the cut-off date"
            ],
            "required_documents": [
                "Aadhaar Card",
                "Bank Passbook (First Page)",
                "Land Possession Certificate (LPC) or 7/12 Extract",
                "Sowing Certificate (for non-loanee farmers)"
            ],
            "critical_deadlines": {
                "kharif": "31st July",
                "rabi": "31st December"
            },
            "steps_flow": [
                {"id": "init", "text": "Basic Verification"},
                {"id": "land", "text": "Land Details Verification"},
                {"id": "crop", "text": "Crop Loss Details"},
                {"id": "docs", "text": "Document Upload"},
                {"id": "review", "text": "Final Review"}
            ]
        }
