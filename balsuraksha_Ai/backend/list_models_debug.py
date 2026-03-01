import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def list_all_models():
    keys = {
        "GROQ_CHAT_API_KEY": os.getenv('GROQ_CHAT_API_KEY'),
        "GROQ_IMAGE_API_KEY": os.getenv('GROQ_IMAGE_API_KEY'),
        "GROQ_API_KEY": os.getenv('GROQ_API_KEY')
    }
    
    with open("model_list_debug.txt", "w", encoding="utf-8") as f:
        for name, key in keys.items():
            f.write(f"\n--- {name} ---\n")
            if not key:
                f.write("No key found\n")
                continue
            try:
                client = Groq(api_key=key)
                models = client.models.list()
                for m in models.data:
                    f.write(f"{m.id}\n")
            except Exception as e:
                f.write(f"Error: {e}\n")

if __name__ == "__main__":
    list_all_models()
