import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def list_models():
    api_key = os.getenv('GROQ_CHAT_API_KEY') or os.getenv('GROQ_API_KEY')
    if not api_key:
        print("Error: No API key found")
        return

    try:
        client = Groq(api_key=api_key)
        models = client.models.list()
        print("Available Groq Models:")
        for model in models.data:
            print(f"- {model.id}")
    except Exception as e:
        print(f"Error occurred: {e}")

if __name__ == "__main__":
    list_models()
