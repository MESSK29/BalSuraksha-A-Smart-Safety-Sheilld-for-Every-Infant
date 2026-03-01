"""
Supervisor Dashboard Controller
Read-only analytics and monitoring endpoints for PHC-level supervisors.
All queries aggregate data across anganwadi centres under the supervisor's PHC.
"""

from flask import jsonify, request
from database.db_config import get_db
from datetime import datetime, timedelta


def get_supervisor_overview():
    """Section 1: KPI metrics for the analytics header"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        # Total Anganwadi Workers
        cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'anganwadi_worker'")
        total_workers = cursor.fetchone()[0]

        # Total Registered Children
        cursor.execute("SELECT COUNT(*) FROM children")
        total_children = cursor.fetchone()[0]

        # Risk Distribution
        cursor.execute("SELECT COUNT(*) FROM children WHERE status = 'high_risk'")
        high_risk = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM children WHERE status = 'medium_risk'")
        medium_risk = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM children WHERE status = 'low_risk'")
        low_risk = cursor.fetchone()[0]

        # Screening stats (this month)
        first_of_month = datetime.now().replace(day=1).strftime('%Y-%m-%d')
        cursor.execute("SELECT COUNT(*) FROM screenings WHERE created_at >= ?", (first_of_month,))
        screenings_this_month = cursor.fetchone()[0]

        # Pending screenings = children with no screening record
        cursor.execute("""
            SELECT COUNT(*) FROM children c
            WHERE NOT EXISTS (SELECT 1 FROM screenings s WHERE s.child_id = c.id)
        """)
        pending_screenings = cursor.fetchone()[0]

        # Vaccination coverage
        cursor.execute("SELECT COUNT(*) FROM vaccinations WHERE status = 'completed'")
        vaccines_completed = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM vaccinations WHERE status = 'pending'")
        vaccines_pending = cursor.fetchone()[0]

        # Distinct centres
        cursor.execute("SELECT COUNT(DISTINCT anganwadi_centre) FROM children")
        total_centres = cursor.fetchone()[0]

        conn.close()
        return jsonify({
            'success': True,
            'overview': {
                'totalWorkers': total_workers,
                'totalChildren': total_children,
                'highRisk': high_risk,
                'mediumRisk': medium_risk,
                'lowRisk': low_risk,
                'screeningsThisMonth': screenings_this_month,
                'pendingScreenings': pending_screenings,
                'vaccinesCompleted': vaccines_completed,
                'vaccinesPending': vaccines_pending,
                'totalCentres': total_centres
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_worker_performance():
    """Section 2: Anganwadi worker performance tracking with calculated scores"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT id, full_name, email, mobile, anganwadi_centre, created_at
            FROM users WHERE role = 'anganwadi_worker'
        """)
        workers = []
        for row in cursor.fetchall():
            worker = dict(row)
            wid = worker['id']

            # Children registered by this worker
            cursor.execute("SELECT COUNT(*) FROM children WHERE registered_by = ?", (wid,))
            children_count = cursor.fetchone()[0]

            # Screenings completed (via children registered by worker)
            cursor.execute("""
                SELECT COUNT(*) FROM screenings s
                JOIN children c ON s.child_id = c.id
                WHERE c.registered_by = ?
            """, (wid,))
            screenings_count = cursor.fetchone()[0]

            # High risk cases reported
            cursor.execute("""
                SELECT COUNT(*) FROM screenings s
                JOIN children c ON s.child_id = c.id
                WHERE c.registered_by = ? AND s.risk_level IN ('high', 'high_risk')
            """, (wid,))
            high_risk_reported = cursor.fetchone()[0]

            # Recent screening activity (last 30 days)
            thirty_days_ago = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
            cursor.execute("""
                SELECT COUNT(*) FROM screenings s
                JOIN children c ON s.child_id = c.id
                WHERE c.registered_by = ? AND s.created_at >= ?
            """, (wid, thirty_days_ago))
            recent_screenings = cursor.fetchone()[0]

            # Performance Score Calculation
            # Screenings completed weight: 40%
            screening_score = min(screenings_count * 10, 100) * 0.4
            # Data completeness (children with screenings / total children): 30%
            accuracy_score = (screenings_count / max(children_count, 1)) * 100 * 0.3
            # Timeliness (recent activity vs total): 30%
            timeliness_score = min(recent_screenings * 20, 100) * 0.3

            performance_score = round(min(screening_score + accuracy_score + timeliness_score, 100))

            # Status badge
            if performance_score >= 80:
                status = 'Excellent'
            elif performance_score >= 50:
                status = 'Good'
            else:
                status = 'Needs Attention'

            workers.append({
                'id': wid,
                'name': worker['full_name'],
                'email': worker['email'],
                'mobile': worker['mobile'],
                'centre': worker['anganwadi_centre'],
                'childrenHandled': children_count,
                'screeningsCompleted': screenings_count,
                'highRiskReported': high_risk_reported,
                'recentScreenings': recent_screenings,
                'performanceScore': performance_score,
                'status': status,
                'joinedAt': worker['created_at']
            })

        conn.close()
        return jsonify({'success': True, 'workers': workers}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_children_registry():
    """Section 3: All children under PHC with advanced filters"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        # Query params for filtering
        risk_filter = request.args.get('risk', '')
        centre_filter = request.args.get('centre', '')
        age_group = request.args.get('ageGroup', '')
        search = request.args.get('search', '')

        query = """
            SELECT c.id, c.name, c.dob, c.gender, c.parent_name, c.parent_mobile,
                   c.anganwadi_centre, c.status, c.address,
                   c.latitude, c.longitude,
                   (SELECT s.risk_level FROM screenings s WHERE s.child_id = c.id ORDER BY s.created_at DESC LIMIT 1) as latest_risk,
                   (SELECT s.created_at FROM screenings s WHERE s.child_id = c.id ORDER BY s.created_at DESC LIMIT 1) as last_screening_date,
                   (SELECT COUNT(*) FROM vaccinations v WHERE v.child_id = c.id AND v.status = 'completed') as vaccines_completed,
                   (SELECT COUNT(*) FROM vaccinations v WHERE v.child_id = c.id AND v.status = 'pending') as vaccines_pending
            FROM children c WHERE 1=1
        """
        params = []

        if risk_filter:
            query += " AND c.status = ?"
            params.append(risk_filter)

        if centre_filter:
            query += " AND c.anganwadi_centre = ?"
            params.append(centre_filter)

        if search:
            query += " AND (c.name LIKE ? OR c.parent_name LIKE ? OR c.parent_mobile LIKE ?)"
            search_term = f"%{search}%"
            params.extend([search_term, search_term, search_term])

        if age_group:
            now = datetime.now()
            if age_group == '0-3':
                min_dob = (now - timedelta(days=365 * 3)).strftime('%Y-%m-%d')
                query += " AND c.dob >= ?"
                params.append(min_dob)
            elif age_group == '3-6':
                max_dob = (now - timedelta(days=365 * 3)).strftime('%Y-%m-%d')
                min_dob = (now - timedelta(days=365 * 6)).strftime('%Y-%m-%d')
                query += " AND c.dob >= ? AND c.dob < ?"
                params.extend([min_dob, max_dob])

        query += " ORDER BY c.created_at DESC"

        cursor.execute(query, params)
        children = []
        for row in cursor.fetchall():
            child = dict(row)
            # Calculate age
            if child['dob']:
                try:
                    dob = datetime.strptime(child['dob'], '%Y-%m-%d')
                    age_days = (datetime.now() - dob).days
                    years = age_days // 365
                    months = (age_days % 365) // 30
                    child['age'] = f"{years}y {months}m" if years > 0 else f"{months}m"
                except Exception:
                    child['age'] = 'N/A'
            else:
                child['age'] = 'N/A'

            # Growth status from latest growth record
            cursor.execute("""
                SELECT weight, height FROM growth_records
                WHERE child_id = ? ORDER BY recorded_at DESC LIMIT 1
            """, (child['id'],))
            gr = cursor.fetchone()
            if gr and gr['weight'] and gr['height']:
                bmi = gr['weight'] / ((gr['height'] / 100) ** 2) if gr['height'] > 0 else 0
                if bmi < 14:
                    child['growthStatus'] = 'Underweight'
                elif bmi > 20:
                    child['growthStatus'] = 'Overweight'
                else:
                    child['growthStatus'] = 'Normal'
            else:
                child['growthStatus'] = 'No Data'

            children.append(child)

        # Get distinct centres for filter dropdown
        cursor.execute("SELECT DISTINCT anganwadi_centre FROM children ORDER BY anganwadi_centre")
        centres = [row['anganwadi_centre'] for row in cursor.fetchall()]

        conn.close()
        return jsonify({'success': True, 'children': children, 'centres': centres}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_risk_alerts():
    """Section 4: High-risk alert center with AI observations"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT c.id, c.name, c.parent_name, c.parent_mobile,
                   c.anganwadi_centre, c.address, c.latitude, c.longitude,
                   s.risk_level, s.assessment_json, s.created_at as screening_date,
                   s.symptoms, s.worker_notes
            FROM children c
            JOIN screenings s ON s.child_id = c.id
            WHERE s.risk_level IN ('high', 'high_risk')
            AND s.id = (SELECT MAX(s2.id) FROM screenings s2 WHERE s2.child_id = c.id)
            ORDER BY s.created_at DESC
        """)

        alerts = []
        for row in cursor.fetchall():
            alert = dict(row)
            # Parse assessment JSON for recommendation
            import json
            recommendation = 'Immediate medical consultation recommended.'
            risk_reason = alert.get('symptoms') or 'AI-detected developmental risk factors'
            try:
                if alert.get('assessment_json'):
                    assessment = json.loads(alert['assessment_json'])
                    recommendation = assessment.get('recommendation', recommendation)
                    risk_reason = assessment.get('reasons', risk_reason) or assessment.get('summary', risk_reason)
            except Exception:
                pass

            # Find assigned worker
            cursor.execute("""
                SELECT u.full_name FROM users u
                JOIN children ch ON ch.registered_by = u.id
                WHERE ch.id = ?
            """, (alert['id'],))
            worker_row = cursor.fetchone()

            alerts.append({
                'childId': alert['id'],
                'childName': alert['name'],
                'parentName': alert['parent_name'],
                'parentMobile': alert['parent_mobile'],
                'centre': alert['anganwadi_centre'],
                'address': alert['address'],
                'latitude': alert['latitude'],
                'longitude': alert['longitude'],
                'riskLevel': alert['risk_level'],
                'riskReason': risk_reason,
                'recommendation': recommendation,
                'screeningDate': alert['screening_date'],
                'assignedWorker': worker_row['full_name'] if worker_row else 'Unassigned'
            })

        conn.close()
        return jsonify({'success': True, 'alerts': alerts}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_trend_data():
    """Section 5: Monthly trend data for charts"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        # Monthly screening counts (last 6 months)
        months = []
        for i in range(5, -1, -1):
            dt = datetime.now() - timedelta(days=30 * i)
            month_start = dt.replace(day=1).strftime('%Y-%m-%d')
            next_month = (dt.replace(day=28) + timedelta(days=4)).replace(day=1).strftime('%Y-%m-%d')
            label = dt.strftime('%b %Y')

            cursor.execute("SELECT COUNT(*) FROM screenings WHERE created_at >= ? AND created_at < ?",
                           (month_start, next_month))
            total = cursor.fetchone()[0]

            cursor.execute("""
                SELECT COUNT(*) FROM screenings
                WHERE created_at >= ? AND created_at < ? AND risk_level IN ('high', 'high_risk')
            """, (month_start, next_month))
            high = cursor.fetchone()[0]

            cursor.execute("""
                SELECT COUNT(*) FROM screenings
                WHERE created_at >= ? AND created_at < ? AND risk_level IN ('medium', 'medium_risk')
            """, (month_start, next_month))
            medium = cursor.fetchone()[0]

            cursor.execute("""
                SELECT COUNT(*) FROM screenings
                WHERE created_at >= ? AND created_at < ? AND risk_level IN ('low', 'low_risk')
            """, (month_start, next_month))
            low = cursor.fetchone()[0]

            months.append({
                'label': label,
                'total': total,
                'high': high,
                'medium': medium,
                'low': low
            })

        # Screening coverage
        cursor.execute("SELECT COUNT(*) FROM children")
        total_children = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(DISTINCT child_id) FROM screenings")
        screened_children = cursor.fetchone()[0]
        coverage = round((screened_children / max(total_children, 1)) * 100)

        # Risk distribution for donut chart
        cursor.execute("""
            SELECT status, COUNT(*) as count FROM children GROUP BY status
        """)
        risk_distribution = [dict(row) for row in cursor.fetchall()]

        conn.close()
        return jsonify({
            'success': True,
            'trends': {
                'monthly': months,
                'coverage': coverage,
                'totalChildren': total_children,
                'screenedChildren': screened_children,
                'riskDistribution': risk_distribution
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_ai_insights():
    """Section 8: AI-derived insights from data patterns"""
    try:
        conn = get_db()
        cursor = conn.cursor()

        insights = []

        # Insight 1: Risk trend comparison (this month vs last month)
        now = datetime.now()
        this_month_start = now.replace(day=1).strftime('%Y-%m-%d')
        last_month_start = (now.replace(day=1) - timedelta(days=1)).replace(day=1).strftime('%Y-%m-%d')

        cursor.execute("""
            SELECT COUNT(*) FROM screenings
            WHERE risk_level IN ('high', 'high_risk') AND created_at >= ?
        """, (this_month_start,))
        high_this_month = cursor.fetchone()[0]

        cursor.execute("""
            SELECT COUNT(*) FROM screenings
            WHERE risk_level IN ('high', 'high_risk') AND created_at >= ? AND created_at < ?
        """, (last_month_start, this_month_start))
        high_last_month = cursor.fetchone()[0]

        if high_last_month > 0:
            change = round(((high_this_month - high_last_month) / high_last_month) * 100)
            if change > 0:
                insights.append({
                    'type': 'warning',
                    'title': 'High Risk Cases Increasing',
                    'titleTe': 'అధిక ప్రమాద కేసులు పెరుగుతున్నాయి',
                    'message': f'High-risk screenings increased by {change}% compared to last month.',
                    'messageTe': f'గత నెలతో పోలిస్తే అధిక-ప్రమాద స్క్రీనింగ్‌లు {change}% పెరిగాయి.',
                    'metric': f'+{change}%',
                    'severity': 'high'
                })
            else:
                insights.append({
                    'type': 'success',
                    'title': 'High Risk Cases Declining',
                    'titleTe': 'అధిక ప్రమాద కేసులు తగ్గుతున్నాయి',
                    'message': f'High-risk screenings decreased by {abs(change)}% compared to last month.',
                    'messageTe': f'గత నెలతో పోలిస్తే అధిక-ప్రమాద స్క్రీనింగ్‌లు {abs(change)}% తగ్గాయి.',
                    'metric': f'{change}%',
                    'severity': 'low'
                })

        # Insight 2: Centres needing attention
        cursor.execute("""
            SELECT anganwadi_centre, COUNT(*) as cnt FROM children
            WHERE status IN ('high_risk', 'medium_risk')
            GROUP BY anganwadi_centre ORDER BY cnt DESC LIMIT 3
        """)
        top_risk_centres = cursor.fetchall()
        for centre_row in top_risk_centres:
            insights.append({
                'type': 'info',
                'title': f'Centre Needs Attention',
                'titleTe': 'కేంద్రానికి శ్రద్ధ అవసరం',
                'message': f'{centre_row["anganwadi_centre"]} has {centre_row["cnt"]} at-risk children requiring follow-up.',
                'messageTe': f'{centre_row["anganwadi_centre"]}లో {centre_row["cnt"]} ప్రమాద శిశువులు ఉన్నారు.',
                'metric': str(centre_row['cnt']),
                'severity': 'medium'
            })

        # Insight 3: Screening coverage gap
        cursor.execute("SELECT COUNT(*) FROM children")
        total = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(DISTINCT child_id) FROM screenings")
        screened = cursor.fetchone()[0]
        unscreened = total - screened
        if unscreened > 0:
            insights.append({
                'type': 'action',
                'title': 'Screening Coverage Gap',
                'titleTe': 'స్క్రీనింగ్ కవరేజ్ లోటు',
                'message': f'{unscreened} children have never been screened. Schedule screenings immediately.',
                'messageTe': f'{unscreened} శిశువులకు ఇంకా స్క్రీనింగ్ జరగలేదు.',
                'metric': str(unscreened),
                'severity': 'high'
            })

        # Insight 4: Worker performance pattern
        cursor.execute("""
            SELECT u.full_name, COUNT(s.id) as scr_count FROM users u
            LEFT JOIN children c ON c.registered_by = u.id
            LEFT JOIN screenings s ON s.child_id = c.id AND s.created_at >= ?
            WHERE u.role = 'anganwadi_worker'
            GROUP BY u.id
            HAVING scr_count = 0
        """, ((now - timedelta(days=30)).strftime('%Y-%m-%d'),))
        inactive_workers = cursor.fetchall()
        if inactive_workers:
            names = ', '.join([r['full_name'] for r in inactive_workers[:3]])
            insights.append({
                'type': 'warning',
                'title': 'Inactive Workers Detected',
                'titleTe': 'నిష్క్రియ వర్కర్లు గుర్తించబడ్డారు',
                'message': f'{len(inactive_workers)} worker(s) have no screening activity in 30 days: {names}.',
                'messageTe': f'{len(inactive_workers)} వర్కర్(లు) 30 రోజులలో స్క్రీనింగ్ చేయలేదు.',
                'metric': str(len(inactive_workers)),
                'severity': 'medium'
            })

        conn.close()
        return jsonify({'success': True, 'insights': insights}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
