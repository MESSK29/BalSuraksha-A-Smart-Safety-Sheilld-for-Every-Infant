import cloudinary
import cloudinary.uploader
import os
from dotenv import load_dotenv

load_dotenv()

# Configure Cloudinary
# Note: CLOUDINARY_URL is automatically used by the library if set in environment.
# We don't need to call cloudinary.config() manually if the URL is in the environment.
# However, for safety, we can check if it's present.

def upload_image(file, folder="balsuraksha"):
    """
    Upload an image to Cloudinary and return the secure URL.
    Returns None if upload fails.
    """
    try:
        if not file:
            return None
            
        # Check if production URL is set
        if "your_cloudinary_url" in os.getenv('CLOUDINARY_URL', ''):
            print("Cloudinary URL not configured, skipping upload.")
            return None

        result = cloudinary.uploader.upload(file, folder=folder)
        return result.get('secure_url')
    except Exception as e:
        print(f"Cloudinary upload error: {str(e)}")
        return None
