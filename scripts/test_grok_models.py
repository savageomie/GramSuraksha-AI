import os
import sys
from openai import OpenAI
from dotenv import load_dotenv

# Load env from backend folder
env_path = os.path.join(os.getcwd(), 'backend', '.env')
load_dotenv(env_path)

api_key = os.getenv("GROK_API_KEY")
print(f"API Key present: {bool(api_key)}")
# print(f"API Key (first 5 chars): {api_key[:5] if api_key else 'None'}")

client = OpenAI(
    api_key=api_key,
    base_url="https://api.x.ai/v1"
)

models_to_test = ["grok-2-latest", "grok-2", "grok-beta", "grok-vision-beta"]

for model in models_to_test:
    print(f"\n--- Testing Model: {model} ---")
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": "Hello, are you working?"}],
        )
        print("SUCCESS")
        print(f"Response: {response.choices[0].message.content}")
        # If success, we can break or continue
        break
    except Exception as e:
        print("FAILURE")
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Message: {e}")
        # Try to print response body/json if available in the error
        if hasattr(e, 'response') and e.response:
             print(f"Server Response: {e.response.text}")
