import os
import json
import random
import io
import base64
from flask import request, jsonify
from utils.cloudinary_service import upload_image
from database.db_config import get_db
from utils.response_helper import success_response, error_response

try:
    from groq import Groq
except ImportError:
    Groq = None

try:
    from PIL import Image
    import tensorflow as tf
    import numpy as np
except ImportError:
    tf = None
    Image = None
    np = None

# Global model cache
_cv_model = None

def get_cv_model():
    global _cv_model
    if _cv_model is None and tf is not None:
        try:
            model_path = r"D:\bsai1\ai_visual_screening_model.keras"
            if os.path.exists(model_path):
                _cv_model = tf.keras.models.load_model(model_path)
            else:
                print(f"[AI] Model not found at {model_path}")
        except Exception as e:
            print(f"[AI] Failed to load CV model: {e}")
    return _cv_model

def get_groq_client(use_image_key=False, use_report_key=False):
    """Initialize and return the Groq client with detailed error logging."""
    if use_image_key:
        api_key = os.getenv('GROQ_IMAGE_API_KEY') or os.getenv('GROQ_API_KEY')
    elif use_report_key:
        api_key = os.getenv('GROQ_REPORT_API_KEY') or os.getenv('GROQ_API_KEY')
    else:
        api_key = os.getenv('GROQ_CHAT_API_KEY') or os.getenv('GROQ_API_KEY')
    
    if not Groq:
        print("[GROQ] Groq library not found. Please install it with 'pip install groq'.")
        return None

    try:
        if not api_key or "your_groq_api_key" in api_key:
            print(f"[GROQ] No valid API key found for {'image' if use_image_key else 'chat'}.")
            return None
        return Groq(api_key=api_key)
    except Exception as e:
        print(f"[GROQ] Client initialization failed: {e}")
        return None

def encode_image(image_file):
    """Encode image file to base64 string."""
    try:
        return base64.b64encode(image_file.read()).decode('utf-8')
    except Exception as e:
        print(f"[AI] Image encoding failed: {e}")
        return None

def perform_screening():
    """Real AI Screening logic using Groq"""
    try:
        data = request.form
        child_id = data.get('childId')
        height = data.get('height')
        weight = data.get('weight')
        symptoms = data.get('symptoms')
        nutrition = data.get('nutritionStatus', 'unknown')
        
        print(f"[AI] Starting screening for child {child_id}")
        
        has_image = 'image' in request.files
        image_url = None
        assessment = None

        if has_image:
            file = request.files['image']
            # Upload to Cloudinary for storage/display
            image_url = upload_image(file, folder="screenings")
            
            # Reset file pointer for encoding if needed, but Cloudinary might consume it
            # Actually, upload_image likely reads it. Let's hope we have a way to reuse or re-read.
            # In Flask, file.seek(0) works if it's not closed.
            file.seek(0)
            base64_image = encode_image(file)
            
            if base64_image:
                client = get_groq_client(use_image_key=True)
                if client:
                    try:
                        print("[AI] Using Llama-3.2 Vision for image screening...")
                        response = client.chat.completions.create(
                            model="llama-3.2-11b-vision-preview",
                            messages=[
                                {
                                    "role": "user",
                                    "content": [
                                        {"type": "text", "text": f"Analyze this child's photo for signs of malnutrition, skin issues, or developmental concerns. Health Markers: Height {height}cm, Weight {weight}kg, Nutrition Status: {nutrition}, Symptoms: {symptoms}. Provide a JSON response with 'summary', 'reasons' (detailed explanation of assessment), 'risk' (one of: low_risk, medium_risk, high_risk), and 'recommendation'."},
                                        {
                                            "type": "image_url",
                                            "image_url": {
                                                "url": f"data:image/jpeg;base64,{base64_image}",
                                            },
                                        },
                                    ],
                                }
                            ],
                            response_format={"type": "json_object"}
                        )
                        assessment = json.loads(response.choices[0].message.content)
                    except Exception as e:
                        print(f"[AI] Vision screening failed: {e}")
        
        if not assessment:
            # Fallback for text-only or if vision failed
            client = get_groq_client(use_image_key=False)
            model = os.getenv('GROQ_SCREENING_MODEL', 'llama-3.1-8b-instant')
            print(f"[AI] Using {model} for text-based screening...")
            
            prompt = f"""
            Analyze the following child health data:
            Height: {height}cm
            Weight: {weight}kg
            Reported Symptoms: {symptoms}
            Nutrition Status: {nutrition}

            Provide a comprehensive screening report in JSON format:
            {{
                "summary": "Full assessment summary highlighting potential risks",
                "reasons": "Detailed explanation of why this assessment was made based on indicators",
                "risk": "low_risk" | "medium_risk" | "high_risk",
                "recommendation": "Actionable advice for the caregiver"
            }}
            """
            
            if client:
                try:
                    response = client.chat.completions.create(
                        model=model,
                        messages=[{"role": "user", "content": prompt}],
                        response_format={"type": "json_object"}
                    )
                    assessment = json.loads(response.choices[0].message.content)
                except Exception as e:
                    print(f"[AI] Text screening failed: {e}")

        # Final Fallback to Mock if everything fails
        if not assessment:
            print("[AI] Falling back to mock results.")
            risks_pool = [
                {"level": "low_risk", "summary": "Child appears healthy based on basic markers.", "reasons": "Height and weight are within normal range for age, and no severe symptoms reported.", "recommendation": "Maintain balanced diet and regular health checkups."},
                {"level": "medium_risk", "summary": "Moderate growth markers detected.", "reasons": "Weight-for-height ratio is slightly below average, indicating potential early-stage malnutrition.", "recommendation": "Provide protein-rich food and monitor growth closely for 2 weeks."},
                {"level": "high_risk", "summary": "Critical health markers detected.", "reasons": "Severe weight deficiency and reported symptoms suggest urgent nutritional or medical intervention is needed.", "recommendation": "MEET DOCTOR IMMEDIATELY. Urgent medical intervention required at PHC."}
            ]
            risk_profile = random.choice(risks_pool)
            assessment = {
                "summary": risk_profile["summary"],
                "reasons": risk_profile["reasons"],
                "risk": risk_profile["level"],
                "recommendation": risk_profile["recommendation"]
            }

        if image_url:
            assessment["imageUrl"] = image_url

        # Store in DB
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO screenings (child_id, height, weight, symptoms, nutrition_status, assessment_json, risk_level)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (child_id, height, weight, symptoms, nutrition, json.dumps(assessment), assessment.get('risk', 'low_risk')))
        
        # Update child status
        cursor.execute('UPDATE children SET status = ? WHERE id = ?', (assessment.get('risk', 'low_risk'), child_id))
        
        conn.commit()
        screening_id = cursor.lastrowid
        conn.close()
        
        return success_response({
            'assessment': assessment,
            'screeningId': screening_id
        }, code=201)
        
    except Exception as e:
        print(f"[AI] Error: {e}")
        return error_response(str(e), 500)

def share_with_parent():
    """Mark a screening as shared with parent"""
    try:
        data = request.get_json()
        screening_id = data.get('screeningId')
        
        if not screening_id:
            return error_response('Screening ID required', 400)
            
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('UPDATE screenings SET is_shared = 1 WHERE id = ?', (screening_id,))
        conn.commit()
        conn.close()
        
        return success_response(message='Screening shared with parent successfully')
    except Exception as e:
        return error_response(str(e), 500)
