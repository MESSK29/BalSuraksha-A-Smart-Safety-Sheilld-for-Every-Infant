import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def test():
    key = os.getenv('GROQ_CHAT_API_KEY')
    print(f"Key present: {bool(key)}")
    if not key: return
    
    client = Groq(api_key=key)
    try:
        models = client.models.list()
        print("Successfully listed models.")
        ids = [m.id for m in models.data]
        print(f"Llama 3.1 8B Instant available: {'llama-3.1-8b-instant' in ids}")
        print(f"Llama 3.3 70B available: {'llama-3.3-70b-versatile' in ids}")
        print(f"Llama 3.2 11B Vision available: {'llama-3.2-11b-vision-preview' in ids}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test()
