import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
try:
    client = OpenAI(
        api_key=os.getenv("GROK_API_KEY"),
        base_url="https://api.x.ai" 
    )
    # listing models
    models = client.models.list()
    print("SUCCESS")
except Exception as e:
    print(f"ERROR_START\n{e}\nERROR_END")
