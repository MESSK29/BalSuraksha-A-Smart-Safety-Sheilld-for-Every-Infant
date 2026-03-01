import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def probe_keys_for_model():
    keys = {
        "GROQ_CHAT_API_KEY": os.getenv('GROQ_CHAT_API_KEY'),
        "GROQ_IMAGE_API_KEY": os.getenv('GROQ_IMAGE_API_KEY'),
        "GROQ_REPORT_API_KEY": os.getenv('GROQ_REPORT_API_KEY'),
        "GROQ_API_KEY": os.getenv('GROQ_API_KEY')
    }
    model = "llama-3.2-11b-vision-preview"
    
    for name, key in keys.items():
        if not key: continue
        try:
            client = Groq(api_key=key)
            client.models.retrieve(model)
            print(f"MATCH: {name} HAS access to {model}!")
        except Exception as e:
            print(f"FAIL: {name} does NOT have access to {model}")

if __name__ == "__main__":
    probe_keys_for_model()
