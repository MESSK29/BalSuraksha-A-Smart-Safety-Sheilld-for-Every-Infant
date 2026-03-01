import requests
import json
import sqlite3
import os

API_BASE_URL = 'http://localhost:5000/api/auth'
DB_PATH = './database/balsuraksha.db'

def test_signup_flow(role, email, mobile):
    print(f"\n--- Testing Signup for Role: {role} ---")
    payload = {
        'fullName': f'Test {role}',
        'email': email,
        'mobile': mobile,
        'password': 'Password123!',
        'role': role,
        'anganwadiCentre': 'Anganwadi Centre ,RamalLingeswara Nagar'
    }
    
    try:
        resp = requests.post(f"{API_BASE_URL}/signup", json=payload)
        print(f"Status: {resp.status_code}")
        print(f"Body: {resp.json()}")
        return resp.status_code
    except Exception as e:
        print(f"Error: {e}")
        return 500

def check_db():
    print("\n--- Checking Users in DB ---")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT id, full_name, email, role FROM users")
    for row in cursor.fetchall():
        print(row)
    conn.close()

if __name__ == "__main__":
    test_signup_flow('anganwadi_worker', 'worker@test.com', '1000000001')
    test_signup_flow('parent', 'parent@test.com', '1000000002')
    test_signup_flow('supervisor', 'supervisor@test.com', '1000000003')
    check_db()
