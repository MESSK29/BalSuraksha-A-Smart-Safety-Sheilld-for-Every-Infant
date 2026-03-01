import bcrypt
import re
import os
from flask import request, jsonify
from database.db_config import get_db
from utils.auth_middleware import generate_token
from utils.response_helper import success_response, error_response
from werkzeug.security import check_password_hash as werk_check_hash

VALID_ROLES = ['anganwadi_worker', 'parent', 'supervisor']

def hash_password(password):
    """Hash a password using bcrypt"""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(password, hashed):
    """Verify a password using bcrypt"""
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def is_valid_email(email):
    """Validate email format"""
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return re.match(pattern, email) is not None

def is_valid_mobile(mobile):
    """Validate mobile number - exactly 10 digits"""
    pattern = r'^\d{10}$'
    return re.match(pattern, mobile.replace('+91', '')) is not None

def signup():
    """Handle user signup"""
    try:
        data = request.get_json()
        
        # Validate input
        full_name = data.get('fullName', '').strip()
        email = data.get('email', '').strip()
        mobile = data.get('mobile', '').strip()
        password = data.get('password', '')
        role = data.get('role', '')
        anganwadi_centre = data.get('anganwadiCentre', '').strip()
        
        if not all([full_name, email, mobile, password, role, anganwadi_centre]):
            return error_response('All fields are required (అన్ని ఖాళీలు పూరించాలి)', 400)
        
        # Validate email format
        if not is_valid_email(email):
            return error_response('Invalid email format', 400)
        
        # Validate mobile
        if not is_valid_mobile(mobile):
            return error_response('Mobile number must be 10 digits', 400)
        
        # Remove any formatting from mobile
        mobile_clean = mobile.replace('+91', '').replace(' ', '')
        
        # Validate password
        if len(password) < 8:
            return error_response('Password must be at least 8 characters', 400)
        
        # Validate role
        if role not in VALID_ROLES:
            return error_response('Invalid role selected', 400)
        
        # Check if email already exists
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute('SELECT id FROM users WHERE email = ? OR mobile = ?', (email, mobile_clean))
        if cursor.fetchone():
            conn.close()
            return error_response('Email or mobile already registered', 409)

        # Hash password
        password_hash = hash_password(password)

        # Insert user
        print(f"[DEBUG] Attempting to insert user: {email_clean if 'email_clean' in locals() else email}")
        cursor.execute('''
            INSERT INTO users (full_name, email, mobile, password_hash, role, anganwadi_centre)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (full_name, email, mobile_clean, password_hash, role, anganwadi_centre))

        conn.commit()
        user_id = cursor.lastrowid
        conn.close()

        token = generate_token(user_id, role)
        print(f"[DEBUG] Signup: user_id={user_id}, role={role}, token={token}")

        return success_response({
            'token': token,
            'role': role,
            'userId': user_id,
            'user': {
                'id': user_id,
                'name': full_name,
                'role': role,
                'anganwadiCentre': anganwadi_centre
            }
        }, 'Account created successfully (ఖాతా సృష్టించబడింది)', 201)
        
    except Exception as e:
        print(f"Signup error: {str(e)}")
        return error_response('Signup failed', 500)

def login():
    """Handle user login"""
    try:
        data = request.get_json()
        print(f"[DEBUG] Login payload: {data}")

        # Validate input
        identifier = data.get('identifier', '').strip()
        password = data.get('password', '')
        role = data.get('role', '')

        if not all([identifier, password, role]):
            return error_response('All fields are required', 400)

        # Get user from database
        conn = get_db()
        cursor = conn.cursor()

        identifier_mobile = identifier.replace('+91', '').replace(' ', '')
        cursor.execute('''
            SELECT *
            FROM users
            WHERE (email = ? OR mobile = ?) AND role = ?
        ''', (identifier, identifier_mobile, role))

        user = cursor.fetchone()
        print(f"[DEBUG] DB user lookup result: {bool(user)}")

        if not user:
            conn.close()
            return error_response('User not found', 404)

        db_hash = user['password_hash']
        # First try bcrypt
        try:
            pw_ok = verify_password(password, db_hash)
        except Exception as e:
            pw_ok = False

        # Fallback to werkzeug pbkdf2 hashes if bcrypt fails (compat)
        if not pw_ok:
            try:
                pw_ok = werk_check_hash(db_hash, password)
                print(f"[DEBUG] Fallback werkzeug password check: {pw_ok}")
            except Exception:
                print("[DEBUG] Fallback werkzeug password check failed")

        print(f"[DEBUG] Password comparison result: {pw_ok}")

        if not pw_ok:
            conn.close()
            return error_response('Incorrect password', 401)

        token = generate_token(user['id'], user['role'])
        print(f"[DEBUG] Token for user {user['id']}: {token}")

        conn.close()

        # Successful login - include required shape and user object for compatibility
        return success_response({
            'token': token,
            'role': user['role'],
            'userId': user['id'],
            'user': {
                'id': user['id'],
                'name': user['full_name'],
                'email': user['email'],
                'role': user['role'],
                'anganwadiCentre': user['anganwadi_centre']
            }
        })
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        return error_response('Server error', 500)
