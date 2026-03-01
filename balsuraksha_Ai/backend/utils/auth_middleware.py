import jwt
import os
from functools import wraps
from flask import request, jsonify
from datetime import datetime, timedelta

SECRET_KEY = os.getenv('SECRET_KEY', 'default_secret')


def generate_token(user_id, role):
    """Generate JWT token for a user (includes role and userId)"""
    payload = {
        'userId': user_id,
        'role': role,
        'iat': datetime.utcnow(),
        'exp': datetime.utcnow() + timedelta(days=7)
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm='HS256')
    if isinstance(token, bytes):
        token = token.decode('utf-8')
    print(f"[DEBUG] JWT generated for user {user_id}, role={role}")
    return token

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get('Authorization', None)
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ', 1)[1]
        elif 'token' in request.args:
            token = request.args.get('token')

        if not token:
            return jsonify({'success': False, 'message': 'Token is missing'}), 401

        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
            request.user = data
        except jwt.ExpiredSignatureError:
            return jsonify({'success': False, 'message': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'success': False, 'message': 'Invalid token'}), 401

        return f(*args, **kwargs)
    return decorated

def role_required(required_role):
    def decorator(f):
        @wraps(f)
        @token_required
        def decorated(*args, **kwargs):
            if request.user.get('role') != required_role:
                return jsonify({'message': 'Access denied: Insufficient permissions'}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
