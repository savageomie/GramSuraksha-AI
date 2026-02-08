import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
    api_key=os.getenv("GROK_API_KEY"),
    base_url="https://api.x.ai/v1"
)

print("Test 1: Simple Message (No JSON mode)")
try:
    response = client.chat.completions.create(
        model="grok-2-latest",
        messages=[{"role": "user", "content": "Say hello"}],
    )
    print("SUCCESS")
    print(response.choices[0].message.content)
except Exception as e:
    print(f"TEST 1 FAILED: {e}")

print("-" * 20)

print("Test 2: With JSON mode")
try:
    response = client.chat.completions.create(
        model="grok-2-latest",
        messages=[{"role": "user", "content": "Return JSON: {'hi': 'there'}"}],
        response_format={"type": "json_object"} 
    )
    print("SUCCESS")
except Exception as e:
    print(f"TEST 2 FAILED: {e}")
