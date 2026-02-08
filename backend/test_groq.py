import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GROK_API_KEY") # User put it here
base_url = "https://api.groq.com/openai/v1"

print(f"Testing Key: {api_key[:10]}... against GROQ")

client = OpenAI(api_key=api_key, base_url=base_url)

try:
    response = client.chat.completions.create(
        model="llama-3.1-8b-instant", # Common Groq model
        messages=[{"role": "user", "content": "Hello"}],
    )
    print("SUCCESS: It is a Groq Key!")
    print(response.choices[0].message.content)
except Exception as e:
    print(f"FAILED: {e}")
