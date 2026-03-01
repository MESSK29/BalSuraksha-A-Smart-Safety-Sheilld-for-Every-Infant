import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

def probe_vision_models():
    api_key = os.getenv('GROQ_IMAGE_API_KEY') or os.getenv('GROQ_API_KEY')
    client = Groq(api_key=api_key)
    models = [
        "llama-3.2-11b-vision-preview",
        "llama-3.2-90b-vision-preview",
        "llava-v1.5-7b-4096-preview"
    ]
    
    results = {}
    for model in models:
        try:
            # We don't need to actually call it, just check if it's in the list or try a tiny request
            print(f"Probing {model}...")
            # Try to get model info
            client.models.retrieve(model)
            print(f"MATCH: {model} is available!")
            results[model] = "Available"
        except Exception as e:
            print(f"FAIL: {model} not found or inaccessible: {e}")
            results[model] = "Inaccessible"
            
    return results

if __name__ == "__main__":
    probe_vision_models()
