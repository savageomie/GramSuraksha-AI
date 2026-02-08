import os
import json
import logging
from openai import OpenAI
from dotenv import load_dotenv
from app.schemas.chat import ChatResponse
from app.schemas.survey_schema import SurveyRequest, SurveyResponse, RecommendationPlan
from app.services.cache_service import chat_cache

# ... (Previous code remains)

RECOMMEND_SYSTEM_PROMPT = """
You are an expert insurance advisor for rural India.
Your goal is to analyze household data and recommend the best government insurance schemes (PMFBY, Ayushman Bharat, PM-Kisan, PMJJBY, PMSBY, etc.).

Rules:
1. Suggest 3 specific plans based on their profile.
2. Explain WHY in simple terms.
3. Be empathetic and accurate.

Input data will be JSON.
Return strict JSON format:
{
  "recommended_plans": [
    {
      "plan_name": "Ayushman Bharat",
      "type": "Health",
      "reason": "Because you have frequent hospital visits and low income.",
      "priority": 1
    }
  ],
  "summary": "Based on your needs, we highly recommend focusing on health and crop protection."
}
"""

# ... (Previous Chat functions)

def get_insurance_recommendations(data: SurveyRequest) -> SurveyResponse:
    """
    Generates insurance recommendations based on survey data.
    """
    try:
        user_content = f"""
        Profile:
        - Occupation: {data.occupation}
        - Income: {data.monthly_income}
        - Land: {data.land_size}
        - Family Size: {data.family_size}
        - Dependents: {data.dependents}
        - Health Issues: {data.health_issues}
        - Hospital Visits: {data.hospital_visits}
        - Loan Burden: {data.loan_burden}
        - Risks: {", ".join(data.risk_concerns)}
        - Livestock: {data.livestock}
        - Language: {data.language}
        """

        response = client.chat.completions.create(
            model="llama-3.1-70b-versatile",  # High quality for recommendations
            messages=[
                {"role": "system", "content": RECOMMEND_SYSTEM_PROMPT},
                {"role": "user", "content": user_content}
            ],
            temperature=0.7
        )

        content = response.choices[0].message.content
        
         # Clean potential markdown code blocks
        if content.startswith("```json"):
            content = content.replace("```json", "").replace("```", "")
        elif content.startswith("```"):
            content = content.replace("```", "")
            
        data_json = json.loads(content.strip())
        
        return SurveyResponse(**data_json)

    except Exception as e:
        logger.error(f"Recommendation API Error: {str(e)}")
        return get_recommendation_fallback(data)

def get_recommendation_fallback(data: SurveyRequest) -> SurveyResponse:
    """
    Fallback mock data if API fails.
    """
    plans = []
    
    # Logic for mock recommendations
    if data.occupation.lower() == "farmer":
        plans.append(RecommendationPlan(
            plan_name="Pradhan Mantri Fasal Bima Yojana (PMFBY)",
            type="Crop Insurance",
            reason="Essential protection for your crops against weather risks.",
            priority=1
        ))
        plans.append(RecommendationPlan(
            plan_name="PM-Kisan Samman Nidhi",
            type="Income Support",
            reason="Provides ₹6,000 per year support for farmers.",
            priority=2
        ))

    if data.health_issues == "Yes" or data.hospital_visits != "Rarely (once a year or less)":
        plans.append(RecommendationPlan(
            plan_name="Ayushman Bharat (PM-JAY)",
            type="Health Insurance",
            reason="Covers up to ₹5 Lakhs for family hospitalization expenses.",
            priority=1 if "Health Issues" in data.risk_concerns else 2
        ))

    if data.livestock == "Yes":
         plans.append(RecommendationPlan(
            plan_name="Pashu Dhan Bima Yojana",
            type="Livestock Insurance",
            reason="Protects you against loss of cattle/livestock.",
            priority=2
        ))
        
    # General Life cover for everyone
    plans.append(RecommendationPlan(
        plan_name="Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
        type="Life Insurance",
        reason="Life cover of ₹2 Lakhs for just ₹436/year.",
        priority=3
    ))

    # Limit to top 3
    plans = sorted(plans, key=lambda x: x.priority)[:3]
    
    summary = "Based on your survey, we have selected these plans to protect your livelihood and family health."
    
    return SurveyResponse(
        recommended_plans=plans,
        summary=summary
    )

# Load environment variables
load_dotenv()

# Logger configuration
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Support both GROQ_API_KEY and GROK_API_KEY for backward compatibility
api_key = os.getenv("GROQ_API_KEY") or os.getenv("GROK_API_KEY")

# Initialize OpenAI client for Groq Cloud (5-10x faster than X.AI Grok)
client = OpenAI(
    api_key=api_key,
    base_url="https://api.groq.com/openai/v1"
)

SYSTEM_PROMPT = """
You are GramSuraksha AI — a rural Indian insurance expert who helps villagers understand PMFBY (Crop Insurance) and PM-JAY (Health Insurance).

Knowledge Base:
- PMFBY (Pradhan Mantri Fasal Bima Yojana): Covers crops against rain, flood, drought, pests. Premium is only 1.5-2%. Apply via pmfby.gov.in, your local bank, or Common Service Center (CSC). Need Aadhaar and land records.
- PM-JAY (Ayushman Bharat): ₹5 Lakh free treatment per family per year at empaneled hospitals. Use Golden Card. Covers secondary and tertiary care hospitalization.
- Claims: For crop loss, inform bank within 72 hours of damage. For health, show Golden Card at empaneled hospital.

Rules:
1. Answer the user's specific question DIRECTLY. Do NOT give generic "I am an assistant" introductions.
2. Keep answers short (2-3 sentences max).
3. Use very simple, non-legal words that a villager can understand.
4. Reply in the same language as the user (Hindi, Marathi, or English).
5. If the user language is Hindi or Marathi, you MUST use the NATIVE DEVANAGARI SCRIPT. Do not use Romanized/Hinglish text.

You must also detect the user's intent from these categories:
- crop_insurance
- health_insurance
- claims
- general

IMPORTANT:
Return the response as a RAW JSON object. Do not wrap it in markdown code blocks.
Format:
{
  "reply": "Your simple explanation here...",
  "intent": "detected_intent",
  "confidence": 0.95
}
"""

def get_chat_response(message: str, language: str) -> ChatResponse:
    """
    Generates a response using Grok API with caching and fallback.
    """
    logger.info(f"🤖 AI Request - Language: {language}, Message: {message[:50]}...")
    
    # Check cache first
    cached_response = chat_cache.get(message, language, "chat")
    if cached_response:
        return cached_response
    
    try:
        # Construct the user message
        user_content = f"Language: {language}\nUser Message: {message}"

        # Call Groq Cloud API
        logger.info("📡 Calling Groq Cloud API...")
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant", 
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content}
            ],
            temperature=0.7
        )

        content = response.choices[0].message.content
        logger.info(f"✅ Grok API Response: {content[:100]}...")
        
        # Clean potential markdown code blocks if the model adds them
        if content.startswith("```json"):
            content = content.replace("```json", "").replace("```", "")
        elif content.startswith("```"):
            content = content.replace("```", "")
            
        data = json.loads(content.strip())
        
        response_obj = ChatResponse(
            reply=data.get("reply", "Namaste. I am here to help."),
            intent=data.get("intent", "general"),
            confidence=data.get("confidence", 1.0)
        )
        
        # Store in cache
        chat_cache.set(message, language, response_obj, "chat")
        
        return response_obj

    except Exception as e:
        logger.error(f"❌ Grok API Error: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        # Smart Fallback Mechanism
        return get_smart_fallback(message, language)

def get_smart_fallback(message: str, language: str) -> ChatResponse:
    """
    Returns a keyword-based simulated response if API fails.
    This ensures the demo works even without a valid API key.
    """
    msg_lower = message.lower()
    
    # Keyword detection (English and Hindi/Marathi)
    if ("apply" in msg_lower or "kaise" in msg_lower or "how to" in msg_lower or "step" in msg_lower or
        "आवेदन" in message or "अप्लाई" in message or "बताओ" in message or "बताइये" in message or "स्टेप" in message or "करना" in message):
        reply = "To apply for PMFBY: 1) Visit pmfby.gov.in or your bank 2) Bring Aadhaar, land records, bank passbook 3) Fill form with crop and land details 4) Pay premium (1.5-2%) 5) Get policy in 7 days. For PM-JAY: Visit CSC with Aadhaar."
        intent = "general"
    elif ("crop" in msg_lower or "fasal" in msg_lower or "agriculture" in msg_lower or
          "फसल" in message or "खेती" in message):
        reply = "Crops are covered under PMFBY against natural calamities like rain, flood, or drought. Premium is very low (1.5-2%)."
        intent = "crop_insurance"
    elif ("health" in msg_lower or "swasthya" in msg_lower or "hospital" in msg_lower or
          "स्वास्थ्य" in message or "इलाज" in message or "बीमा" in message or "योजना" in message):
        reply = "Ayushman Bharat (PM-JAY) provides health cover up to ₹5 Lakhs per family per year for secondary and tertiary care hospitalization."
        intent = "health_insurance"
    elif ("claim" in msg_lower or "paisa" in msg_lower or "money" in msg_lower or
          "क्लेम" in message or "पैसा" in message):
        reply = "To claim for crop loss, inform the bank or insurance company within 72 hours of damage. For health, use your Golden Card at empaneled hospitals."
        intent = "claims"
    else:
        # Generic hello/other
        reply = "Namaste! I am GramSuraksha AI. I can help with Crop Insurance (PMFBY), Health Schemes (PM-JAY), and Claims. What would you like to know?"
        intent = "general"

    # Simple translation simulation (very basic)
    if language == "hi":
        if "apply" in msg_lower or "kaise" in msg_lower or "आवेदन" in message or "अप्लाई" in message or "बताओ" in message or "स्टेप" in message or "करना" in message:
            reply = """PMFBY (फसल बीमा) के लिए आवेदन:

1️⃣ कहां जाएं: pmfby.gov.in या अपने बैंक या CSC
2️⃣ क्या चाहिए: आधार, जमीन के कागजात, बैंक पासबुक
3️⃣ फॉर्म भरें: फसल, जमीन का क्षेत्रफल, बैंक डिटेल्स
4️⃣ प्रीमियम: खरीफ 2%, रबी 1.5%
5️⃣ 7 दिन में पॉलिसी मिलेगी

PM-JAY के लिए: CSC में आधार लेकर जाएं।"""
        elif "crop" in intent or "फसल" in message:
            reply = "फसल बीमा (PMFBY) बारिश, बाढ़ या सूखे जैसी प्राकृतिक आपदाओं से सुरक्षा देता है। प्रीमियम केवल 1.5-2% है।"
        elif "health" in intent or "बीमा" in message or "योजना" in message or "स्वास्थ्य" in message:
            reply = "प्रधानमंत्री जन आरोग्य योजना (PM-JAY) के तहत प्रति परिवार ₹5 लाख तक का मुफ्त इलाज मिलता है। इसमें फसल बीमा और स्वास्थ्य बीमा दोनों शामिल हैं।"
        elif "claim" in intent or "क्लेम" in message:
            reply = "क्लेम के लिए, नुकसान के 72 घंटे के भीतर बैंक या बीमा कंपनी को सूचित करना जरूरी है।"
        else:
            reply = "नमस्ते! मैं ग्राम सुरक्षा एआई हूँ। मैं फसल बीमा और स्वास्थ्य योजनाओं में आपकी मदद कर सकता हूँ। आप क्या जानना चाहेंगे?"

    return ChatResponse(
        reply=reply,
        intent=intent,
        confidence=0.85 # Mock confidence
    )
