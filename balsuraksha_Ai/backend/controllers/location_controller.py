import os
import requests
import json
import logging
from flask import request, jsonify
from datetime import datetime

# Setup logging
logger = logging.getLogger(__name__)

def test_geocoding_api():
    """TEST ENDPOINT: Verify Google Maps API configuration and connectivity.
    
    Returns detailed debugging information for troubleshooting.
    Should only be called by administrators.
    
    Response:
    {
        "api_key_configured": true/false,
        "api_key_valid": true/false,
        "google_api_reachable": true/false,
        "test_coordinates": {"lat": 12.9716, "lng": 77.5946},
        "test_result": "Success message or error",
        "status": "Configuration OK" or error reason
    }
    """
    try:
        logger.info("[TEST] Geocoding API diagnostic test started")
        
        result = {
            "timestamp": datetime.now().isoformat(),
            "api_key_configured": False,
            "api_key_valid": False,
            "google_api_reachable": False,
            "test_coordinates": {"lat": 12.9716, "lng": 77.5946},  # Bangalore, India
            "test_result": None,
            "status": None,
            "errors": []
        }
        
        # Step 1: Check API key configuration
        api_key = os.getenv('GOOGLE_MAPS_API_KEY', '').strip()
        
        if not api_key:
            result["errors"].append("GOOGLE_MAPS_API_KEY environment variable not set")
            logger.error("[TEST] API key not configured")
        else:
            result["api_key_configured"] = True
            
            if api_key == 'AIzaSyYourKeyHere' or 'YourKey' in api_key:
                result["errors"].append("GOOGLE_MAPS_API_KEY is set to placeholder value. Update .env with real key.")
                logger.error("[TEST] API key is placeholder")
            else:
                result["api_key_valid"] = True
                logger.info("[TEST] API key appears valid")
        
        # Step 2: Test Google API connectivity
        if result["api_key_valid"]:
            try:
                geocode_url = 'https://maps.googleapis.com/maps/api/geocode/json'
                params = {
                    'latlng': f"{result['test_coordinates']['lat']},{result['test_coordinates']['lng']}",
                    'key': api_key,
                    'language': 'en'
                }
                
                logger.info("[TEST] Testing Google Geocoding API...")
                resp = requests.get(geocode_url, params=params, timeout=10)
                
                result["http_status"] = resp.status_code
                
                if resp.status_code == 200:
                    response_json = resp.json()
                    status = response_json.get('status')
                    
                    result["google_status"] = status
                    
                    if status == 'OK':
                        result["google_api_reachable"] = True
                        address = response_json['results'][0].get('formatted_address', 'Unknown')
                        result["test_result"] = f"✓ API working! Test reverse-geocode returned: {address}"
                        result["status"] = "✓ Configuration OK"
                        logger.info(f"[TEST] API test successful: {address}")
                    else:
                        result["errors"].append(f"Google API returned status: {status}")
                        result["test_result"] = f"✗ Google API error: {status}"
                        if status == 'REQUEST_DENIED':
                            result["errors"].append("Possible causes: API key disabled, API not enabled, key restrictions")
                        elif status == 'OVER_QUERY_LIMIT':
                            result["errors"].append("API quota exceeded")
                        result["status"] = f"Google API Error: {status}"
                        logger.error(f"[TEST] Google API returned {status}")
                else:
                    result["errors"].append(f"Google API HTTP error: {resp.status_code}")
                    result["test_result"] = f"✗ HTTP {resp.status_code} error"
                    result["status"] = f"HTTP {resp.status_code}"
                    logger.error(f"[TEST] HTTP error {resp.status_code}")
                    
            except requests.exceptions.Timeout:
                result["errors"].append("Google API request timeout")
                result["test_result"] = "✗ Request timeout"
                result["status"] = "Network timeout"
                logger.error("[TEST] API timeout")
            except requests.exceptions.ConnectionError as e:
                result["errors"].append(f"Cannot connect to Google API: {str(e)}")
                result["test_result"] = "✗ Connection error"
                result["status"] = "Network error"
                logger.error(f"[TEST] Connection error: {e}")
            except Exception as e:
                result["errors"].append(f"API test error: {str(e)}")
                result["test_result"] = f"✗ Error: {str(e)}"
                result["status"] = "Unknown error"
                logger.error(f"[TEST] Unexpected error: {e}")
        
        # Final status
        if not result["errors"]:
            result["status"] = "✓ Geocoding API fully configured and operational"
        
        logger.info(f"[TEST] Diagnostic complete - Status: {result['status']}")
        return jsonify(result), 200
        
    except Exception as e:
        logger.exception(f"[TEST] Unexpected exception: {e}")
        return jsonify({
            "error": "Diagnostic test failed",
            "message": str(e),
            "status": "Error"
        }), 500


def reverse_geocode():
    """Secure server-side reverse geocode endpoint.
    
    PRODUCTION BACKEND REVERSE GEOCODING - DO NOT CALL FROM FRONTEND
    
    Expects JSON: { "latitude": number, "longitude": number }
    
    Returns:
    {
        "success": true,
        "address": "formatted_address_string",
        "latitude": number,
        "longitude": number
    }
    
    Error Response:
    {
        "success": false,
        "message": "error_description"
    }
    """
    request_id = datetime.now().strftime('%Y%m%d_%H%M%S_%f')
    
    try:
        # Step 1: Parse and validate coordinates
        data = request.get_json() or {}
        lat = data.get('latitude') if 'latitude' in data else data.get('lat')
        lng = data.get('longitude') if 'longitude' in data else data.get('lng')

        msg = f"[{request_id}] Reverse geocode request - lat={lat}, lng={lng}"
        logger.info(msg)
        print(msg) # Ensure visibility in all console types

        if lat is None or lng is None:
            msg = f"[{request_id}] Missing coordinates - lat={lat}, lng={lng}"
            logger.warning(msg)
            print(msg)
            return jsonify({
                'success': False, 
                'message': 'Missing latitude or longitude (అక్షాంశం లేదా రేఖాంశం లేదు)'
            }), 400
        
        # Convert to float
        try:
            lat = float(lat)
            lng = float(lng)
        except (ValueError, TypeError) as e:
            logger.warning(f"[{request_id}] Invalid coordinate format: {e}")
            return jsonify({
                'success': False, 
                'message': 'Invalid coordinate format (సంఖ్య ఫార్మాట్ సరైనది కాదు)'
            }), 400

        # Validate coordinate ranges
        if not (-90 <= lat <= 90):
            logger.warning(f"[{request_id}] Latitude out of range: {lat}")
            return jsonify({
                'success': False, 
                'message': 'Latitude must be between -90 and 90'
            }), 400
            
        if not (-180 <= lng <= 180):
            logger.warning(f"[{request_id}] Longitude out of range: {lng}")
            return jsonify({
                'success': False, 
                'message': 'Longitude must be between -180 and 180'
            }), 400

        # Step 2: Load and validate API key
        api_key = os.getenv('GOOGLE_MAPS_API_KEY', '').strip()
        
        if not api_key:
            logger.error(f"[{request_id}] GOOGLE_MAPS_API_KEY not configured")
            return jsonify({
                'success': False, 
                'message': 'Server configuration error: Maps API key not set (సర్వర్ జోక్స్ బిందువు సరిగా కాలిబ్రేట్ చేయబడలేదు)'
            }), 500
        
        if api_key == 'AIzaSyYourKeyHere' or 'YourKey' in api_key:
            logger.error(f"[{request_id}] API key is placeholder: {api_key}")
        # Step 2: Load API key (for Google Maps)
        api_key = os.getenv('GOOGLE_MAPS_API_KEY', '').strip()
        
        # Step 3: Call Geocoding API (Google First, then Nominatim)
        formatted_address = None
        
        # Try Google Maps if API key is not a placeholder
        if api_key and api_key != 'AIzaSyYourKeyHere' and 'YourKey' not in api_key:
            geocode_url = 'https://maps.googleapis.com/maps/api/geocode/json'
            params = {
                'latlng': f"{lat},{lng}",
                'key': api_key,
                'language': 'en'
            }
            
            logger.info(f"[{request_id}] Calling Google Geocoding API: {lat},{lng}")
            
            try:
                resp = requests.get(geocode_url, params=params, timeout=5)
                if resp.status_code == 200:
                    response_json = resp.json()
                    status = response_json.get('status')
                    if status == 'OK' and response_json.get('results'):
                        formatted_address = response_json['results'][0].get('formatted_address')
                        logger.info(f"[{request_id}] Google Geocode SUCCESS: {formatted_address}")
                    else:
                        logger.warning(f"[{request_id}] Google Geocode API returned status: {status}")
                else:
                    msg = f"[{request_id}] Google Geocode API HTTP error: {resp.status_code}"
                    logger.warning(msg)
                    print(msg)
            except Exception as e:
                msg = f"[{request_id}] Google Geocode failed: {str(e)}"
                logger.warning(msg)
                print(msg)

        # Fallback to Nominatim (OpenStreetMap) if Google failed or was skipped
        if not formatted_address:
            logger.info(f"[{request_id}] Using Nominatim fallback for: {lat},{lng}")
            nominatim_url = f"https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lng}&format=json"
            headers = { 'User-Agent': 'BalSurakshaAPI/1.0' } # Nominatim requires a User-Agent
            
            try:
                resp = requests.get(nominatim_url, headers=headers, timeout=5)
                if resp.status_code == 200:
                    res_json = resp.json()
                    formatted_address = res_json.get('display_name')
                    logger.info(f"[{request_id}] Nominatim SUCCESS: {formatted_address}")
                else:
                    msg = f"[{request_id}] Nominatim API HTTP error: {resp.status_code}"
                    logger.warning(msg)
                    print(msg)
            except Exception as e:
                msg = f"[{request_id}] Nominatim fallback failed: {str(e)}"
                logger.error(msg)
                print(msg)

        # Step 4: Return result
        if formatted_address:
            return jsonify({
                'success': True, 
                'address': formatted_address, 
                'latitude': lat, 
                'longitude': lng,
                'provider': 'google' if api_key and not (api_key == 'AIzaSyYourKeyHere' or 'YourKey' in api_key) else 'nominatim'
            }), 200
        else:
            return jsonify({
                'success': False, 
                'message': 'Could not determine address for this location (ఈ స్థానానికి చిరునామ కనుగొనబడలేదు)'
            }), 404

    except Exception as e:
        logger.exception(f"[{request_id}] Unexpected exception in reverse_geocode: {e}")
        return jsonify({
            'success': False, 
            'message': 'Reverse geocoding service unavailable (సేవ అందుబాటులో లేదు)'
        }), 500
