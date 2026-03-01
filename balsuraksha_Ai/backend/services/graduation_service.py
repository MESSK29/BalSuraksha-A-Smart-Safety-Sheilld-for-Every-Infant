import json
import sqlite3
from datetime import datetime
from database.db_config import get_db

def process_graduations():
    """
    Check for children older than 6 years (2190 days), 
    archive their data, and remove them from active tracking.
    """
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        # 1. Identify children to graduate
        # julianday('now') - julianday(dob) calculation
        cursor.execute("""
            SELECT id, name, dob, registered_by, parent_name 
            FROM children 
            WHERE (julianday('now') - julianday(dob)) >= 2190
        """)
        graduated_children = cursor.fetchall()
        
        results = []
        for child in graduated_children:
            child_id = child['id']
            parent_id = child['registered_by']
            
            # 2. Extract all historical data
            cursor.execute("SELECT * FROM vaccinations WHERE child_id = ?", (child_id,))
            vaccines = [dict(row) for row in cursor.fetchall()]
            
            cursor.execute("SELECT * FROM growth_records WHERE child_id = ?", (child_id,))
            growth = [dict(row) for row in cursor.fetchall()]
            
            cursor.execute("SELECT * FROM screenings WHERE child_id = ?", (child_id,))
            screenings = [dict(row) for row in cursor.fetchall()]
            
            # Compose final report
            report_payload = {
                "child_details": {
                    "name": child['name'],
                    "dob": child['dob'],
                    "parent_name": child['parent_name']
                },
                "history": {
                    "vaccinations": vaccines,
                    "growth_records": growth,
                    "screenings": screenings
                },
                "archived_at": datetime.now().isoformat()
            }
            
            # 3. Store in archived_reports
            cursor.execute("""
                INSERT INTO archived_reports (parent_id, child_name, child_dob, report_data_json)
                VALUES (?, ?, ?, ?)
            """, (parent_id, child['name'], child['dob'], json.dumps(report_payload)))
            
            # 4. Cleanup active records
            # Related tables first
            cursor.execute("DELETE FROM vaccinations WHERE child_id = ?", (child_id,))
            cursor.execute("DELETE FROM growth_records WHERE child_id = ?", (child_id,))
            cursor.execute("DELETE FROM screenings WHERE child_id = ?", (child_id,))
            cursor.execute("DELETE FROM referrals WHERE child_id = ?", (child_id,))
            
            # Finally remove the child
            cursor.execute("DELETE FROM children WHERE id = ?", (child_id,))
            
            results.append(child['name'])
            
        conn.commit()
        print(f"✅ Graduation cleanup complete. Processed {len(results)} children: {', '.join(results)}")
        return results
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Graduation Error: {str(e)}")
        raise e
    finally:
        conn.close()

def get_archived_reports(parent_id):
    """Retrieve archived graduation reports for a parent"""
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            SELECT id, child_name, child_dob, graduation_date, report_data_json 
            FROM archived_reports 
            WHERE parent_id = ? 
            ORDER BY graduation_date DESC
        """, (parent_id,))
        rows = cursor.fetchall()
        
        reports = []
        for row in rows:
            report = dict(row)
            report['report_data'] = json.loads(report['report_data_json'])
            reports.append(report)
        return reports
    finally:
        conn.close()
