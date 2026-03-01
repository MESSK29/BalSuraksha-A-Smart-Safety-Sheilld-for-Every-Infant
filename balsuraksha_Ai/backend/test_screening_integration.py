import os
import json
import base64
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def test_vision_screening():
    api_key = os.getenv('GROQ_IMAGE_API_KEY') or os.getenv('GROQ_API_KEY')
    if not api_key:
        print("Error: No API key found")
        return

    client = Groq(api_key=api_key)
    model = "llama-3.2-11b-vision-preview"
    
    print(f"Testing Groq Vision with Model: {model}")
    
    # Use a dummy base64 image (1x1 transparent pixel) for testing API connectivity
    dummy_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
    
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "This is a test. Just return 'OK' in a JSON field called 'summary' and some dummy text in 'reasons'."},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/png;base64,{dummy_base64}",
                            },
                        },
                    ],
                }
            ],
            response_format={"type": "json_object"}
        )
        print("Vision Response:", response.choices[0].message.content)
    except Exception as e:
        print(f"Vision Error: {e}")

def test_text_screening():
    api_key = os.getenv('GROQ_CHAT_API_KEY') or os.getenv('GROQ_API_KEY')
    model = os.getenv('GROQ_SCREENING_MODEL', 'llama-3.1-8b-instant')
    
    print(f"\nTesting Groq Text with Model: {model}")
    
    client = Groq(api_key=api_key)
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": "Return a JSON object with 'summary': 'OK' and 'reasons': 'Test reason'."}],
            response_format={"type": "json_object"}
        )
        print("Text Response:", response.choices[0].message.content)
    except Exception as e:
        print(f"Text Error: {e}")

if __name__ == "__main__":
    test_vision_screening()
    test_text_screening()
