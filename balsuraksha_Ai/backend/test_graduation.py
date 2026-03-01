import os
import sqlite3
from datetime import datetime, timedelta
import sys

# Add backend to path
sys.path.append(os.path.abspath('.'))

from services.graduation_service import process_graduations
from database.db_config import get_db, init_db

def test_graduation():
    print("🚀 Starting Graduation Logic Test...")
    # Ensure DB is up to date
    init_db()
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # 1. Create a dummy parent if none exists
        cursor.execute("SELECT id FROM users WHERE role = 'parent' LIMIT 1")
        parent = cursor.fetchone()
        if not parent:
            print("❌ No parent found to test with.")
            return
        parent_id = parent['id']
        
        # 2. Insert a child who is exactly 2191 days old (6 years + 1 day)
        dob = (datetime.now() - timedelta(days=2191)).strftime('%Y-%m-%d')
        child_name = "GraduationTestChild"
        
        # Cleanup old test data
        cursor.execute("DELETE FROM children WHERE name = ?", (child_name,))
        
        cursor.execute("""
            INSERT INTO children (name, dob, gender, parent_name, parent_mobile, address, anganwadi_centre, registered_by)
            VALUES (?, ?, 'Female', 'Parent Name', '9000000000', 'Test Address', 'Test Centre', ?)
        """, (child_name, dob, parent_id))
        child_id = cursor.lastrowid
        
        # Add some related data
        cursor.execute("INSERT INTO vaccinations (child_id, vaccine_name, due_date, status) VALUES (?, 'BCG', '2020-01-01', 'completed')", (child_id,))
        
        conn.commit()
        print(f"✅ inserted test child: {child_name} (ID: {child_id}, DOB: {dob})")
        
        # 3. Trigger Graduation
        print("⚙️ Triggering graduation processing...")
        processed = process_graduations()
        
        # 4. Verification
        if child_name in processed:
            print(f"🎉 SUCCESS: {child_name} was graduated!")
        else:
            print(f"❌ FAILURE: {child_name} was NOT graduated. Processed: {processed}")
            
        cursor.execute("SELECT * FROM children WHERE id = ?", (child_id,))
        if not cursor.fetchone():
            print("✅ Child record removed from active database.")
        else:
            print("❌ Child record STILL EXISTS in active database.")
            
        cursor.execute("SELECT * FROM archived_reports WHERE child_name = ?", (child_name,))
        if cursor.fetchone():
            print("✅ Archived report successfully created.")
        else:
            print("❌ Archived report MISSING.")
            
    finally:
        conn.close()

if __name__ == "__main__":
    test_graduation()
