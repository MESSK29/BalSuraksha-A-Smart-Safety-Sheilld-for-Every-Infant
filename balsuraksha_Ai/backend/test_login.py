import requests
import json

API_BASE_URL = 'http://localhost:5000/api/auth'

def test_login(identifier, password, role):
    print(f"\n--- Testing Login for: {identifier} ({role}) ---")
    payload = {
        'identifier': identifier,
        'password': password,
        'role': role
    }
    
    try:
        resp = requests.post(f"{API_BASE_URL}/login", json=payload)
        print(f"Status: {resp.status_code}")
        print(f"Body: {resp.json()}")
        return resp.status_code
    except Exception as e:
        print(f"Error: {e}")
        return 500

if __name__ == "__main__":
    # Test new user
    test_login('supervisor@test.com', 'Password123!', 'supervisor')
    # Test demo user
    test_login('anganwadi@demo.com', 'Demo@123', 'anganwadi_worker')
