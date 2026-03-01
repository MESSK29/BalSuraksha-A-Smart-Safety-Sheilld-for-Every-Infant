from flask import request, jsonify
from database.db_config import get_db
from utils.auth_middleware import token_required

def add_vaccine_record():
    """Add a vaccination record for a child"""
    try:
        data = request.json
        child_id = data.get('childId')
        vaccine_name = data.get('vaccineName')
        due_date = data.get('dueDate')
        
        if not all([child_id, vaccine_name, due_date]):
            return jsonify({'success': False, 'message': 'Missing required fields'}), 400
            
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO vaccinations (child_id, vaccine_name, due_date, status)
            VALUES (?, ?, ?, 'pending')
        ''', (child_id, vaccine_name, due_date))
        
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Vaccine record added'}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def complete_vaccine():
    """Mark a vaccine as completed with proof"""
    try:
        data = request.form
        vaccine_id = data.get('vaccineId')
        comp_date = data.get('completionDate')
        
        # Handle proof image
        proof_url = None
        if 'proof' in request.files:
            file = request.files['proof']
            proof_url = f"/uploads/proof_{file.filename}"
            
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE vaccinations 
            SET completion_date = ?, proof_url = ?, status = 'completed'
            WHERE id = ?
        ''', (comp_date, proof_url, vaccine_id))
        
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Vaccination completed'}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
