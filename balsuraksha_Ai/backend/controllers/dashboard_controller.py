from flask import jsonify, request
from database.db_config import get_db
from utils.auth_middleware import token_required

def get_dashboard_metrics():
    """Aggregate stats based on user role"""
    try:
        user_id = request.user.get('userId')
        role = request.user.get('role')
        
        conn = get_db()
        cursor = conn.cursor()
        
        filter_clause = "registered_by = ?"
        filter_params = (user_id,)
        
        if role == 'parent':
            cursor.execute('SELECT mobile FROM users WHERE id = ?', (user_id,))
            user = cursor.fetchone()
            if user:
                mobile = user['mobile']
                filter_clause = "(parent_mobile = ? OR registered_by = ?)"
                filter_params = (mobile, user_id)

        # Total Children
        cursor.execute(f'SELECT COUNT(*) FROM children WHERE {filter_clause}', filter_params)
        total_children = cursor.fetchone()[0]
        
        # Risk Distribution
        cursor.execute(f'''
            SELECT status, COUNT(*) as count 
            FROM children 
            WHERE {filter_clause}
            GROUP BY status
        ''', filter_params)
        risk_dist = [dict(row) for row in cursor.fetchall()]
        
        # Vaccines Due this week
        cursor.execute(f'''
            SELECT COUNT(*) FROM vaccinations v
            JOIN children c ON v.child_id = c.id
            WHERE c.{filter_clause} AND v.status = 'pending' 
            AND v.due_date <= date('now', '+7 days')
        ''', filter_params)
        vaccines_due = cursor.fetchone()[0]
        
        # Recent Activity
        activity_params = filter_params + filter_params
        cursor.execute(f'''
            SELECT 'registration' as type, name as detail, created_at 
            FROM children WHERE {filter_clause}
            UNION ALL
            SELECT 'screening' as type, risk_level as detail, s.created_at 
            FROM screenings s JOIN children c ON s.child_id = c.id
            WHERE c.{filter_clause}
            ORDER BY created_at DESC LIMIT 10
        ''', activity_params)
        activity = [dict(row) for row in cursor.fetchall()]
        
        conn.close()
        return jsonify({
            'success': True,
            'metrics': {
                'totalChildren': total_children,
                'vaccinesDue': vaccines_due,
                'riskDistribution': risk_dist,
                'recentActivity': activity
            }
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

def get_notifications():
    """Fetch actionable alerts based on user role"""
    try:
        user_id = request.user.get('userId')
        role = request.user.get('role')
        
        conn = get_db()
        cursor = conn.cursor()
        
        filter_clause = "registered_by = ?"
        filter_params = (user_id,)
        
        if role == 'parent':
            cursor.execute('SELECT mobile FROM users WHERE id = ?', (user_id,))
            user = cursor.fetchone()
            if user:
                mobile = user['mobile']
                filter_clause = "(parent_mobile = ? OR registered_by = ?)"
                filter_params = (mobile, user_id)
        
        notifications = []
        
        # 1. Overdue Vaccines
        cursor.execute(f'''
            SELECT c.name, v.vaccine_name, v.due_date 
            FROM vaccinations v
            JOIN children c ON v.child_id = c.id
            WHERE c.{filter_clause} AND v.status = 'pending' 
            AND v.due_date < date('now')
            LIMIT 5
        ''', filter_params)
        for row in cursor.fetchall():
            notifications.append({
                'type': 'danger',
                'message': f"Vaccine {row['vaccine_name']} overdue for {row['name']}",
                'time': row['due_date']
            })
            
        # 2. High Risk Children
        cursor.execute(f'''
            SELECT name, created_at FROM children 
            WHERE {filter_clause} AND status = 'high_risk'
            ORDER BY created_at DESC LIMIT 5
        ''', filter_params)
        for row in cursor.fetchall():
            notifications.append({
                'type': 'warning',
                'message': f"Immediate attention needed for {row['name']} (High Risk)",
                'time': 'Urgent'
            })

        # 3. Recent Screenings with warnings
        cursor.execute(f'''
            SELECT c.name, s.risk_level, s.created_at 
            FROM screenings s JOIN children c ON s.child_id = c.id
            WHERE c.{filter_clause} AND s.risk_level IN ('high', 'medium')
            ORDER BY s.created_at DESC LIMIT 5
        ''', filter_params)
        for row in cursor.fetchall():
            notifications.append({
                'type': 'info',
                'message': f"AI Screening warning for {row['name']}: {row['risk_level'].upper()}",
                'time': row['created_at']
            })

        conn.close()
        return jsonify({
            'success': True,
            'notifications': notifications
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
