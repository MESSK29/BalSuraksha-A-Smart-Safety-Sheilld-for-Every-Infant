from flask import request, jsonify
from database.db_config import get_db
from utils.auth_middleware import token_required

def add_growth_record():
    """Add a monthly growth record for a child"""
    try:
        data = request.json
        child_id = data.get('childId')
        height = float(data.get('height'))
        weight = float(data.get('weight'))
        
        # Calculate BMI
        bmi = weight / ((height/100) ** 2) if height > 0 else 0
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO growth_records (child_id, height, weight, bmi)
            VALUES (?, ?, ?, ?)
        ''', (child_id, height, weight, bmi))
        
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Growth record added', 'bmi': round(bmi, 2)}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def get_growth_history(child_id):
    """Get growth history for charts"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM growth_records WHERE child_id = ? ORDER BY recorded_at ASC', (child_id,))
        records = [dict(row) for row in cursor.fetchall()]
        conn.close()
        return jsonify({'success': True, 'records': records}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
