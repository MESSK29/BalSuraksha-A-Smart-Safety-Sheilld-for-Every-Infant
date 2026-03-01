import os
import re
import requests
from datetime import datetime, date
from flask import request, jsonify
from database.db_config import get_db
from utils.auth_middleware import token_required
from utils.response_helper import success_response, error_response
from datetime import datetime, date, timedelta

from utils.cloudinary_service import upload_image

import base64
try:
    from cryptography.fernet import Fernet
    _FERNET_AVAILABLE = True
except Exception:
    _FERNET_AVAILABLE = False

# Encryption Global Setup
_fernet_instance = None
def get_fernet():
    global _fernet_instance
    if _fernet_instance: return _fernet_instance
    ENC_KEY = os.getenv('ENCRYPTION_KEY')
    if _FERNET_AVAILABLE and ENC_KEY:
        try:
            _fernet_instance = Fernet(ENC_KEY.encode())
        except Exception:
            pass
    return _fernet_instance

def encrypt_value(v):
    if not v: return v
    f = get_fernet()
    if f:
        try: return f.encrypt(v.encode()).decode()
        except Exception: return v
    return v

def decrypt_value(v):
    if not v: return v
    f = get_fernet()
    if f:
        try: return f.decrypt(v.encode()).decode()
        except Exception: return v
    return v

def register_child():
    """Register a new child"""
    try:
        data = request.form
        user_id = request.user.get('userId')
        
        name = data.get('name')
        dob = data.get('dob')
        gender = data.get('gender')
        parent_name = data.get('parentName')
        parent_mobile = data.get('parentMobile')
        address = data.get('address')
        centre = data.get('anganwadiCentre')
        cert_raw = data.get('birthCertificateNumber', '')
        birth_certificate_number = cert_raw.strip() if cert_raw else None
        
        if not all([name, dob, gender, parent_name, parent_mobile, address, centre, birth_certificate_number]):
            return error_response('All mandatory fields required. Missing certificate number (సర్వ ప్రశ్న: తప్పనిసరి ఫీల్డ్‌లు అవసరం)', 400)

        # Certificate validation: alphanumeric and dash only, 6-20 chars
        cert_re = re.compile(r'^[A-Za-z0-9-]{6,20}$')
        if not cert_re.match(birth_certificate_number):
            return error_response('Invalid certificate format (ఫార్మాట్ సరైనది కాదు)', 400)

        # DOB validation: not future, age between 0 and 6
        try:
            dob_dt = datetime.strptime(dob, '%Y-%m-%d').date()
        except Exception:
            return error_response('Invalid Date of Birth format (పుట్టిన తేదీ ఫార్మాట్ సరైనది కాదు)', 400)
        today = date.today()
        if dob_dt > today:
            return error_response('Invalid Date of Birth for ICDS age group (ICDS వయస్సు ప్రమాణాలకు సరిపోలదు)', 400)
        age_days = (today - dob_dt).days
        if age_days / 365.25 > 6:
            return error_response('Invalid Date of Birth for ICDS age group (ICDS వయస్సు ప్రమాణాలకు సరిపోలదు)', 400)

        # Heuristic for suspicious pattern: long repeating chars or many dashes
        def is_suspicious(s):
            if not s: return False
            # repeating char sequence of length 4+
            if re.search(r'(.)\1\1\1', s):
                return True
            if s.count('-') > 3:
                return True
            return False

        verification_status = 'Verified (ధృవీకరించబడింది)'
        if is_suspicious(birth_certificate_number):
            verification_status = 'Flagged (సందేహాస్పదం)'


            
        # Handle real Cloudinary upload
        photo_url = None
        if 'photo' in request.files:
            photo_url = upload_image(request.files['photo'], folder="children")

        # Attempt server-side geocoding of address to lat/lng using Google Geocoding API (if configured)
        # However, PRIORITIZE coordinates sent from frontend (live location) if present
        frontend_lat = data.get('latitude')
        frontend_lng = data.get('longitude')
        
        latitude = None
        longitude = None
        
        # Parse frontend coords if they look valid
        try:
            if frontend_lat and frontend_lng:
                latitude = float(frontend_lat)
                longitude = float(frontend_lng)
        except (ValueError, TypeError):
            pass

        # Server-side fallback if frontend didn't provide coords
        if latitude is None or longitude is None:
            GMAP_KEY = os.getenv('GOOGLE_MAPS_API_KEY')
            if GMAP_KEY and address and 'AIzaSyYourKeyHere' not in GMAP_KEY:
                try:
                    geocode_url = 'https://maps.googleapis.com/maps/api/geocode/json'
                    params = {'address': address, 'key': GMAP_KEY}
                    resp = requests.get(geocode_url, params=params, timeout=5)
                    if resp.status_code == 200:
                        j = resp.json()
                        if j.get('results'):
                            loc = j['results'][0]['geometry']['location']
                            latitude = float(loc.get('lat'))
                            longitude = float(loc.get('lng'))
                except Exception as ge:
                    print('Geocode error:', ge)

        # Read location capture metadata from form (set by frontend when live location used)
        auto_loc = data.get('auto_location_captured')
        location_captured_by_role = data.get('location_captured_by_role')
        location_timestamp = data.get('location_timestamp')
        try:
            auto_loc_flag = bool(int(auto_loc)) if auto_loc is not None else False
        except Exception:
            auto_loc_flag = False
            
        conn = get_db()
        cursor = conn.cursor()
        # Duplicate prevention: certificate must be unique
        query_val = encrypt_value(birth_certificate_number)
        cursor.execute('SELECT id, parent_mobile FROM children WHERE birth_certificate_number = ?', (query_val,))
        existing = cursor.fetchone()
        if existing:
            return error_response('Certificate already registered (ఈ ధృవీకరణ సంఖ్యతో శిశువు ఇప్పటికే నమోదు చేయబడింది)', 400)

        verification_status = 'Verified (ధృవీకరించబడింది)'
        if is_suspicious(birth_certificate_number):
            verification_status = 'Flagged (సందేహాస్పదం)'

        # Insert including new columns: birth_certificate_number (possibly encrypted), verification_status, created_by_worker_id
        stored_cert = encrypt_value(birth_certificate_number)
        cursor.execute('''
            INSERT INTO children (name, dob, gender, birth_weight, parent_name, parent_mobile, address, anganwadi_centre, phc_name, photo_url, status, registered_by, birth_certificate_number, verification_status, created_by_worker_id, latitude, longitude, auto_location_captured, location_captured_by_role, location_timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (name, dob, gender, data.get('birthWeight') or None, parent_name, parent_mobile, address, centre, data.get('phc_name') or None, photo_url, 'low_risk', user_id, stored_cert, verification_status, user_id, latitude, longitude, int(auto_loc_flag), location_captured_by_role, location_timestamp))
        
        conn.commit()
        child_id = cursor.lastrowid
        
        # --- Generate Default Vaccination Schedule ---
        generate_default_vaccines(cursor, child_id, dob)
        conn.commit()
        
        # Fetch the newly created child to return it completely
        cursor.execute('SELECT * FROM children WHERE id = ?', (child_id,))
        new_child_row = cursor.fetchone()
        conn.close()
        
        if not new_child_row:
             return error_response('Registration failed to retrieve record', 500)

        new_child = dict(new_child_row)
        # Decrypt for the immediate UI update if needed (worker role context)
        if new_child.get('birth_certificate_number'):
            new_child['birth_certificate_number'] = decrypt_value(new_child['birth_certificate_number'])

        return success_response({
            'child': new_child
        }, 'Child registered successfully (శిశువు నమోదు విజయవంతం)', 201)
        
    except Exception as e:
        print(f"Child registration error: {str(e)}")
        return error_response('Registration failed: ' + str(e), 500)

def get_children():
    """Get list of children based on user role"""
    try:
        user_id = request.user.get('userId')
        role = request.user.get('role')
        
        conn = get_db()
        cursor = conn.cursor()
        
        if role == 'parent':
            # Get parent's mobile number
            cursor.execute('SELECT mobile FROM users WHERE id = ?', (user_id,))
            user = cursor.fetchone()
            if not user:
                conn.close()
                return error_response('User not found', 404)
            
            mobile = user['mobile']
            cursor.execute('SELECT * FROM children WHERE parent_mobile = ? OR registered_by = ? ORDER BY created_at DESC', (mobile, user_id))
        else:
            # Worker filters by registered_by (or anganwadi_centre in the future)
            cursor.execute('SELECT * FROM children WHERE registered_by = ? ORDER BY created_at DESC', (user_id,))
            
        children = [dict(row) for row in cursor.fetchall()]
        conn.close()
        # Role based exposure: parents should not see certificate number
        role = request.user.get('role')
        if role == 'parent':
            for c in children:
                if 'birth_certificate_number' in c:
                    c.pop('birth_certificate_number', None)
        else:
            # decrypt certificate values for allowed roles
            for c in children:
                if 'birth_certificate_number' in c and c['birth_certificate_number']:
                    c['birth_certificate_number'] = decrypt_value(c['birth_certificate_number'])
        return success_response({'children': children})
    except Exception as e:
        return error_response(str(e), 500)

def get_child_details(child_id):
    """Get full details of a child including screenings and vaccines"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM children WHERE id = ?', (child_id,))
        child = cursor.fetchone()
        if not child:
            conn.close()
            return error_response('Child not found', 404)
            
        role = request.user.get('role')
        if role == 'parent':
            cursor.execute('SELECT * FROM screenings WHERE child_id = ? AND is_shared = 1 ORDER BY created_at DESC', (child_id,))
        else:
            cursor.execute('SELECT * FROM screenings WHERE child_id = ? ORDER BY created_at DESC', (child_id,))
        screenings = [dict(row) for row in cursor.fetchall()]
        
        cursor.execute('SELECT * FROM vaccinations WHERE child_id = ? ORDER BY due_date ASC', (child_id,))
        vaccines = [dict(row) for row in cursor.fetchall()]
        
        conn.close()
        role = request.user.get('role')
        child_dict = dict(child)
        if role == 'parent':
            child_dict.pop('birth_certificate_number', None)
        else:
            if 'birth_certificate_number' in child_dict and child_dict['birth_certificate_number']:
                child_dict['birth_certificate_number'] = decrypt_value(child_dict['birth_certificate_number'])

        return success_response({
            'child': child_dict,
            'screenings': screenings,
            'vaccines': vaccines
        })
    except Exception as e:
        return error_response(str(e), 500)

def generate_default_vaccines(cursor, child_id, dob_str):
    """Generate ICDS vaccination schedule based on DOB"""
    try:
        dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
        
        # Detailed MoHFW India Immunization Schedule
        schedule = [
            # AT BIRTH (0 days)
            ("BCG", 0), ("Hepatitis B (Birth Dose)", 0), ("OPV-0 (Polio Birth Dose)", 0),
            
            # 6 WEEKS (42 days)
            ("OPV-1", 42), ("Pentavalent-1 (DPT+HepB+Hib)", 42), 
            ("fIPV-1 (Injectable Polio)", 42), ("Rotavirus-1", 42), ("PCV-1", 42),
            
            # 10 WEEKS (70 days)
            ("OPV-2", 70), ("Pentavalent-2", 70), ("Rotavirus-2", 70),
            
            # 14 WEEKS (98 days)
            ("OPV-3", 98), ("Pentavalent-3", 98), ("fIPV-2", 98), 
            ("Rotavirus-3", 98), ("PCV-2", 98),
            
            # 9-12 MONTHS (~270 days)
            ("MR-1 (Measles-Rubella)", 270), ("PCV Booster", 270), 
            ("JE-1", 270), ("Vitamin A (1st Dose)", 270),
            
            # 16-24 MONTHS (~480 days)
            ("DPT Booster-1", 480), ("OPV Booster", 480), ("MR-2", 480), 
            ("JE-2", 480), ("Vitamin A (2nd Dose)", 480),
            
            # 2-5 YEARS (Vitamin A every 6 months roughly)
            ("Vitamin A (3rd Dose)", 660), ("Vitamin A (4th Dose)", 840),
            ("Vitamin A (5th Dose)", 1020), ("Vitamin A (6th Dose)", 1200),
            ("Vitamin A (7th Dose)", 1380), ("Vitamin A (8th Dose)", 1560),
            ("Vitamin A (9th Dose)", 1740),
            
            # 5-6 YEARS (1825 days)
            ("DPT Booster-2", 1825)
        ]
        
        for name, days in schedule:
            due_date = dob + timedelta(days=days)
            cursor.execute('''
                INSERT INTO vaccinations (child_id, vaccine_name, due_date, status)
                VALUES (?, ?, ?, 'pending')
            ''', (child_id, name, due_date.isoformat()))
    except Exception as e:
        print(f"Error generating vaccines: {str(e)}")

def delete_child_record(child_id):
    """Delete a child and all related records"""
    try:
        user_id = request.user.get('userId')
        role = request.user.get('role')
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Security check
        cursor.execute('SELECT registered_by FROM children WHERE id = ?', (child_id,))
        child = cursor.fetchone()
        
        if not child:
            conn.close()
            return error_response('Child not found', 404)
            
        # Permission: registered_by or supervisor
        if role != 'supervisor' and child['registered_by'] != user_id:
            conn.close()
            return error_response('Unauthorized (అనధికారిక ప్రవేశం)', 403)
            
        # Cleanup
        cursor.execute('DELETE FROM screenings WHERE child_id = ?', (child_id,))
        cursor.execute('DELETE FROM vaccinations WHERE child_id = ?', (child_id,))
        cursor.execute('DELETE FROM growth_records WHERE child_id = ?', (child_id,))
        cursor.execute('DELETE FROM referrals WHERE child_id = ?', (child_id,))
        cursor.execute('DELETE FROM children WHERE id = ?', (child_id,))
        
        conn.commit()
        conn.close()
        
        return success_response(message='Child deleted successfully (శిశువు రికార్డు తొలగించబడింది)')
    except Exception as e:
        return error_response(str(e), 500)
