import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def test_groq():
    api_key = os.getenv('GROQ_CHAT_API_KEY') or os.getenv('GROQ_API_KEY')
    model = os.getenv('GROQ_CHAT_MODEL', 'llama-3.3-70b-versatile')
    
    print(f"Testing Groq with Model: {model}")
    print(f"API Key present: {bool(api_key)}")
    
    if not api_key:
        print("Error: No API key found")
        return

    try:
        client = Groq(api_key=api_key)
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": "Hello, are you working?"}
            ]
        )
        print("Response received successfully!")
        print(completion.choices[0].message.content)
    except Exception as e:
        print(f"Error occurred: {e}")

if __name__ == "__main__":
    test_groq()
