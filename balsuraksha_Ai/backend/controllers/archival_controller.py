from flask import jsonify, request
from services.graduation_service import get_archived_reports

def get_parent_archives():
    """Retrieve all archived graduation reports for the logged-in parent"""
    try:
        user_id = request.user.get('userId')
        if not user_id:
            return jsonify({'success': False, 'message': 'User not identified'}), 401
            
        reports = get_archived_reports(user_id)
        return jsonify({
            'success': True,
            'reports': reports
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
