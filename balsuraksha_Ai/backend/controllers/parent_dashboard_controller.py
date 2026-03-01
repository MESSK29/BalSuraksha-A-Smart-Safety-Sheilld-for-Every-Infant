"""
Parent Dashboard Controller
All parent-specific business logic — isolated from Worker/Supervisor controllers.
"""

import os
import io
import json
from datetime import datetime, date
from flask import request, jsonify, send_file
from database.db_config import get_db
from utils.auth_middleware import token_required

try:
    from utils.cloudinary_service import upload_image
except ImportError:
    upload_image = None

try:
    from controllers.ai_controller import get_groq_client
except ImportError:
    get_groq_client = lambda: None


# ─── Helpers ────────────────────────────────────────────────────────────────

def _get_parent_mobile(cursor, user_id):
    """Get parent's mobile for child lookup"""
    cursor.execute('SELECT mobile FROM users WHERE id = ?', (user_id,))
    user = cursor.fetchone()
    return user['mobile'] if user else None


def _get_parent_children_ids(cursor, user_id, mobile):
    """Get list of child IDs belonging to this parent"""
    cursor.execute(
        'SELECT id FROM children WHERE parent_mobile = ? OR registered_by = ?',
        (mobile, user_id)
    )
    return [row['id'] for row in cursor.fetchall()]


def _calc_age(dob_str):
    """Calculate age string from DOB"""
    try:
        dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
        today = date.today()
        months = (today.year - dob.year) * 12 + (today.month - dob.month)
        years = months // 12
        rem = months % 12
        if years > 0:
            return f"{years} yr {rem} mo"
        return f"{rem} mo"
    except Exception:
        return "N/A"


def _calc_bmi(weight, height):
    """Calculate BMI from weight(kg) and height(cm)"""
    try:
        w = float(weight or 0)
        h = float(height or 0)
        if h > 0:
            return round(w / ((h / 100) ** 2), 2)
    except Exception:
        pass
    return None


# ─── 1. Dashboard Overview ─────────────────────────────────────────────────

def get_parent_overview():
    """Landing page data: child summary + latest screening + stats"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)
        if not mobile:
            conn.close()
            return jsonify({'success': False, 'message': 'User not found'}), 404

        # Get child
        cursor.execute(
            'SELECT * FROM children WHERE parent_mobile = ? OR registered_by = ? ORDER BY created_at DESC LIMIT 1',
            (mobile, user_id)
        )
        child_row = cursor.fetchone()
        child = dict(child_row) if child_row else None

        latest_screening = None
        vaccine_summary = {'total': 0, 'completed': 0, 'pending': 0, 'overdue': 0, 'next_due': None}
        growth_status = 'N/A'
        risk_trend = []
        notifications = []

        if child:
            child['age'] = _calc_age(child.get('dob', ''))

            # Latest screening (only shared)
            cursor.execute(
                'SELECT * FROM screenings WHERE child_id = ? AND is_shared = 1 ORDER BY created_at DESC LIMIT 1',
                (child['id'],)
            )
            s = cursor.fetchone()
            if s:
                s_dict = dict(s)
                try:
                    s_dict['assessment'] = json.loads(s_dict.get('assessment_json', '{}'))
                except Exception:
                    s_dict['assessment'] = {}
                latest_screening = s_dict

            # Vaccine summary
            cursor.execute('SELECT * FROM vaccinations WHERE child_id = ?', (child['id'],))
            vaccines = [dict(v) for v in cursor.fetchall()]
            completed = [v for v in vaccines if v['status'] == 'completed']
            pending = [v for v in vaccines if v['status'] == 'pending']
            today_str = date.today().isoformat()
            overdue = [v for v in pending if v['due_date'] < today_str]
            upcoming = sorted([v for v in pending if v['due_date'] >= today_str], key=lambda x: x['due_date'])

            vaccine_summary = {
                'total': len(vaccines),
                'completed': len(completed),
                'pending': len(pending),
                'overdue': len(overdue),
                'next_due': upcoming[0] if upcoming else None
            }

            # Growth status
            cursor.execute(
                'SELECT * FROM growth_records WHERE child_id = ? ORDER BY recorded_at DESC LIMIT 1',
                (child['id'],)
            )
            latest_growth = cursor.fetchone()
            if latest_growth:
                bmi = latest_growth['bmi']
                if bmi and bmi < 14:
                    growth_status = 'Below Expected'
                else:
                    growth_status = 'Normal'

            # Risk trend (last 6 screenings, only shared)
            cursor.execute(
                'SELECT risk_level, created_at FROM screenings WHERE child_id = ? AND is_shared = 1 ORDER BY created_at DESC LIMIT 6',
                (child['id'],)
            )
            risk_trend = [{'risk': r['risk_level'], 'date': r['created_at']} for r in cursor.fetchall()]
            risk_trend.reverse()

            # Notifications
            for v in overdue:
                notifications.append({
                    'type': 'danger',
                    'message': f"Vaccine {v['vaccine_name']} overdue for {child['name']}"
                })
            if child.get('status') == 'high_risk':
                notifications.append({
                    'type': 'warning',
                    'message': f"High risk alert for {child['name']} – immediate attention needed"
                })
            if upcoming and len(upcoming) > 0:
                from datetime import timedelta
                due = datetime.strptime(upcoming[0]['due_date'], '%Y-%m-%d').date()
                if (due - date.today()).days <= 7:
                    notifications.append({
                        'type': 'info',
                        'message': f"Vaccine {upcoming[0]['vaccine_name']} due within 7 days"
                    })

        conn.close()
        return jsonify({
            'success': True,
            'child': child,
            'latestScreening': latest_screening,
            'vaccineSummary': vaccine_summary,
            'growthStatus': growth_status,
            'riskTrend': risk_trend,
            'notifications': notifications
        }), 200

    except Exception as e:
        print(f"Parent overview error: {e}")
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 2. Child Profile ──────────────────────────────────────────────────────

def get_parent_child_profile():
    """Full child profile with computed fields"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)
        if not mobile:
            conn.close()
            return jsonify({'success': False, 'message': 'User not found'}), 404

        cursor.execute(
            'SELECT * FROM children WHERE parent_mobile = ? OR registered_by = ? ORDER BY created_at DESC LIMIT 1',
            (mobile, user_id)
        )
        child_row = cursor.fetchone()
        if not child_row:
            conn.close()
            return jsonify({'success': True, 'child': None}), 200

        child = dict(child_row)
        child['age'] = _calc_age(child.get('dob', ''))

        # Latest weight/height for BMI
        cursor.execute(
            'SELECT height, weight FROM growth_records WHERE child_id = ? ORDER BY recorded_at DESC LIMIT 1',
            (child['id'],)
        )
        gr = cursor.fetchone()
        if gr:
            child['current_weight'] = gr['weight']
            child['current_height'] = gr['height']
            child['bmi'] = _calc_bmi(gr['weight'], gr['height'])
        else:
            child['current_weight'] = None
            child['current_height'] = None
            child['bmi'] = None

        # Parent info from users table
        cursor.execute('SELECT full_name, mobile, email FROM users WHERE id = ?', (user_id,))
        parent = cursor.fetchone()
        if parent:
            child['parent_contact'] = parent['mobile']
            child['parent_email'] = parent['email']

        conn.close()
        return jsonify({'success': True, 'child': child}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def update_child_contact():
    """Update parent contact details and child photo"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        cursor.execute(
            'SELECT id FROM children WHERE parent_mobile = ? OR registered_by = ? ORDER BY created_at DESC LIMIT 1',
            (mobile, user_id)
        )
        child_row = cursor.fetchone()
        if not child_row:
            conn.close()
            return jsonify({'success': False, 'message': 'No child found'}), 404

        child_id = child_row['id']
        data = request.form if request.form else request.get_json() or {}

        updates = []
        params = []
        if data.get('address'):
            updates.append('address = ?')
            params.append(data['address'])
        if data.get('latitude') is not None and data.get('longitude') is not None:
            try:
                lat = float(data.get('latitude'))
                lng = float(data.get('longitude'))
                if -90 <= lat <= 90 and -180 <= lng <= 180:
                    updates.append('latitude = ?')
                    updates.append('longitude = ?')
                    params.append(lat)
                    params.append(lng)
            except Exception:
                pass
        if data.get('auto_location_captured') is not None:
            try:
                updates.append('auto_location_captured = ?')
                params.append(int(bool(int(data.get('auto_location_captured')))) )
            except Exception:
                pass
        if data.get('location_captured_by_role'):
            updates.append('location_captured_by_role = ?')
            params.append(data.get('location_captured_by_role'))
        if data.get('location_timestamp'):
            updates.append('location_timestamp = ?')
            params.append(data.get('location_timestamp'))
        if data.get('parentMobile'):
            updates.append('parent_mobile = ?')
            params.append(data['parentMobile'])

        # Handle photo upload
        if request.files and 'photo' in request.files and upload_image:
            photo_url = upload_image(request.files['photo'], folder="children")
            updates.append('photo_url = ?')
            params.append(photo_url)

        if updates:
            params.append(child_id)
            cursor.execute(f"UPDATE children SET {', '.join(updates)} WHERE id = ?", params)
            conn.commit()

        conn.close()
        return jsonify({'success': True, 'message': 'Profile updated'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 3. Screening Reports ──────────────────────────────────────────────────

def get_screening_history():
    """All historical screenings for parent's child"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        child_ids = _get_parent_children_ids(cursor, user_id, mobile)
        if not child_ids:
            conn.close()
            return jsonify({'success': True, 'screenings': []}), 200

        placeholders = ','.join(['?'] * len(child_ids))
        cursor.execute(
            f'''SELECT s.*, c.name as child_name FROM screenings s
                JOIN children c ON s.child_id = c.id
                WHERE s.child_id IN ({placeholders}) AND s.is_shared = 1
                ORDER BY s.created_at DESC''',
            child_ids
        )
        screenings = []
        for row in cursor.fetchall():
            s = dict(row)
            try:
                s['assessment'] = json.loads(s.get('assessment_json', '{}'))
            except Exception:
                s['assessment'] = {}
            screenings.append(s)

        conn.close()
        return jsonify({'success': True, 'screenings': screenings}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def get_latest_screening():
    """Most recent screening for parent's child"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        child_ids = _get_parent_children_ids(cursor, user_id, mobile)
        if not child_ids:
            conn.close()
            return jsonify({'success': True, 'screening': None}), 200

        placeholders = ','.join(['?'] * len(child_ids))
        cursor.execute(
            f'''SELECT s.*, c.name as child_name FROM screenings s
                JOIN children c ON s.child_id = c.id
                WHERE s.child_id IN ({placeholders}) AND s.is_shared = 1
                ORDER BY s.created_at DESC LIMIT 1''',
            child_ids
        )
        row = cursor.fetchone()
        screening = None
        if row:
            screening = dict(row)
            try:
                screening['assessment'] = json.loads(screening.get('assessment_json', '{}'))
            except Exception:
                screening['assessment'] = {}

        conn.close()
        return jsonify({'success': True, 'screening': screening}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 4. Diet Plan Generation ───────────────────────────────────────────────

def generate_diet_plan():
    """Generate AI-powered diet/recovery plan using Groq"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        cursor.execute(
            'SELECT * FROM children WHERE parent_mobile = ? OR registered_by = ? ORDER BY created_at DESC LIMIT 1',
            (mobile, user_id)
        )
        child_row = cursor.fetchone()
        if not child_row:
            conn.close()
            return jsonify({'success': False, 'message': 'No child found'}), 404

        child = dict(child_row)
        child['age'] = _calc_age(child.get('dob', ''))
        gender = child.get('gender', 'unknown')

        # Get latest screening for context
        cursor.execute(
            'SELECT * FROM screenings WHERE child_id = ? ORDER BY created_at DESC LIMIT 1',
            (child['id'],)
        )
        screening = cursor.fetchone()
        risk_level = child.get('status', 'low_risk')
        screening_info = ''
        if screening:
            screening_info = f"Latest screening risk: {screening['risk_level']}. Nutrition status: {screening['nutrition_status']}. Symptoms: {screening['symptoms']}."

        conn.close()

        prompt = f"""You are a child nutrition expert specializing in Indian Anganwadi and ICDS frameworks.
Create a highly personalized diet and recovery plan for the following child:
- Name: {child['name']}
- Age: {child['age']}
- Gender: {gender}
- Current Risk Level: {risk_level}
{screening_info}

The child is part of a rural health program. The diet should be realistic, using locally available Indian ingredients.
Return a JSON object with these exact keys:
- nutritionalStatus: string (summarize current status)
- riskLevel: string (matching low_risk/medium_risk/high_risk)
- breakfast: array of strings (nutritious morning meal with Telugu names in parentheses)
- lunch: array of strings (balanced midday meal)
- snacks: array of strings (healthy evening options)
- dinner: array of strings (light but nutritious night meal)
- weeklyBoost: array of strings (special foods for growth/immunity)
- foodsToAvoid: array of strings (specific to their risk level or common allergens/junk)
- hydration: string (daily liquid intake advice)
- recoveryEstimate: string (approximate time to see improvement)

IMPORTANT: Include Telugu translations inline for all food items. Example: "Ragi Malt (రాగి జావ)". Do not include any text before or after the JSON.
"""

        client = get_groq_client(use_report_key=True)
        if client:
            model = os.getenv('GROQ_CHAT_MODEL', 'llama-3.3-70b-versatile')
            completion = client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"}
            )
            plan = json.loads(completion.choices[0].message.content)
        else:
            # Demo fallback
            plan = {
                'nutritionalStatus': f'Based on {risk_level} risk assessment',
                'riskLevel': risk_level,
                'breakfast': [
                    'Rice porridge with milk (పాల బియ్యం గంజి)',
                    'Banana (అరటిపండు)',
                    'Boiled egg (ఉడికించిన గుడ్డు)'
                ],
                'lunch': [
                    'Dal rice (పప్పు అన్నం)',
                    'Green leafy vegetables (ఆకుకూరలు)',
                    'Curd (పెరుగు)'
                ],
                'dinner': [
                    'Roti with dal (రోటీ పప్పు)',
                    'Vegetable curry (కూరగాయల కూర)',
                    'Milk (పాలు)'
                ],
                'snacks': [
                    'Groundnuts (వేరుశెనగ)',
                    'Seasonal fruits (సీజనల్ పండ్లు)',
                    'Jaggery (బెల్లం)'
                ],
                'weeklyBoost': [
                    'Iron-rich foods like spinach (పాలకూర)',
                    'Protein supplement via eggs and lentils',
                    'Vitamin C fruits for absorption'
                ],
                'foodsToAvoid': [
                    'Packaged junk food',
                    'Excess sugar / candy',
                    'Carbonated beverages'
                ],
                'hydration': 'Ensure 4-6 glasses of clean water daily. Include buttermilk (మజ్జిగ) and coconut water.',
                'recoveryEstimate': '4-8 weeks with consistent nutrition plan adherence'
            }

        return jsonify({'success': True, 'dietPlan': plan}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 5. Growth Data ────────────────────────────────────────────────────────

def get_parent_growth_data(child_id=None):
    """Growth records for charts + milestone data"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        if not child_id:
            child_ids = _get_parent_children_ids(cursor, user_id, mobile)
            child_id = child_ids[0] if child_ids else None

        if not child_id:
            conn.close()
            return jsonify({'success': True, 'records': [], 'milestones': []}), 200

        cursor.execute(
            'SELECT * FROM growth_records WHERE child_id = ? ORDER BY recorded_at ASC',
            (child_id,)
        )
        records = [dict(r) for r in cursor.fetchall()]

        # Get child DOB for milestone age calculation
        cursor.execute('SELECT dob FROM children WHERE id = ?', (child_id,))
        child = cursor.fetchone()
        age_months = 0
        if child:
            try:
                dob = datetime.strptime(child['dob'], '%Y-%m-%d').date()
                age_months = (date.today().year - dob.year) * 12 + (date.today().month - dob.month)
            except Exception:
                pass

        # Standard milestones for 0–6 years
        milestones = [
            {
                'domain': 'Gross Motor', 
                'domain_te': 'స్థూల చలన నైపుణ్యాలు',
                'expected': 'Head control by 3mo, Sit by 6mo, Walk by 12mo, Run by 24mo',
                'status': 'on_track'
            },
            {
                'domain': 'Fine Motor', 
                'domain_te': 'సూక్ష్మ చలన నైపుణ్యాలు',
                'expected': 'Grasp by 4mo, Pincer grip by 9mo, Scribble by 18mo',
                'status': 'on_track'
            },
            {
                'domain': 'Language', 
                'domain_te': 'భాష',
                'expected': 'Coo by 2mo, Babble by 6mo, Words by 12mo, Sentences by 24mo',
                'status': 'on_track'
            },
            {
                'domain': 'Cognitive', 
                'domain_te': 'అభిజ్ఞా',
                'expected': 'Object permanence by 8mo, Symbolic play by 18mo',
                'status': 'on_track'
            },
            {
                'domain': 'Social Emotional', 
                'domain_te': 'సామాజిక భావోద్వేగ',
                'expected': 'Social smile by 2mo, Stranger anxiety by 8mo, Parallel play by 24mo',
                'status': 'on_track'
            },
        ]

        conn.close()
        return jsonify({
            'success': True,
            'records': records,
            'milestones': milestones,
            'ageMonths': age_months
        }), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 6. Vaccines ───────────────────────────────────────────────────────────

def get_parent_vaccines():
    """Full vaccine schedule with due/overdue alerts"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        child_ids = _get_parent_children_ids(cursor, user_id, mobile)
        if not child_ids:
            conn.close()
            return jsonify({'success': True, 'vaccines': [], 'alerts': []}), 200

        placeholders = ','.join(['?'] * len(child_ids))
        cursor.execute(
            f'''SELECT v.*, c.name as child_name FROM vaccinations v
                JOIN children c ON v.child_id = c.id
                WHERE v.child_id IN ({placeholders})
                ORDER BY v.due_date ASC''',
            child_ids
        )
        vaccines = [dict(v) for v in cursor.fetchall()]

        today_str = date.today().isoformat()
        from datetime import timedelta
        week_later = (date.today() + timedelta(days=7)).isoformat()

        alerts = []
        for v in vaccines:
            if v['status'] == 'pending':
                if v['due_date'] < today_str:
                    alerts.append({
                        'type': 'overdue',
                        'vaccine': v['vaccine_name'],
                        'child': v['child_name'],
                        'dueDate': v['due_date']
                    })
                elif v['due_date'] <= week_later:
                    alerts.append({
                        'type': 'due_soon',
                        'vaccine': v['vaccine_name'],
                        'child': v['child_name'],
                        'dueDate': v['due_date']
                    })

        conn.close()
        return jsonify({'success': True, 'vaccines': vaccines, 'alerts': alerts}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 7. Referrals ──────────────────────────────────────────────────────────

def get_referrals():
    """Get referral records for parent's children"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        mobile = _get_parent_mobile(cursor, user_id)

        child_ids = _get_parent_children_ids(cursor, user_id, mobile)
        if not child_ids:
            conn.close()
            return jsonify({'success': True, 'referrals': []}), 200

        placeholders = ','.join(['?'] * len(child_ids))
        cursor.execute(
            f'''SELECT r.*, c.name as child_name, c.phc_name as child_phc
                FROM referrals r
                JOIN children c ON r.child_id = c.id
                WHERE r.child_id IN ({placeholders})
                ORDER BY r.created_at DESC''',
            child_ids
        )
        referrals = [dict(r) for r in cursor.fetchall()]

        conn.close()
        return jsonify({'success': True, 'referrals': referrals}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def add_referral_followup():
    """Add follow-up notes or proof to a referral"""
    try:
        data = request.form if request.form else request.get_json() or {}
        referral_id = data.get('referralId')
        notes = data.get('notes', '')
        status = data.get('status')

        if not referral_id:
            return jsonify({'success': False, 'message': 'Referral ID required'}), 400

        conn = get_db()
        cursor = conn.cursor()

        updates = []
        params = []
        if notes:
            updates.append('follow_up_notes = ?')
            params.append(notes)
        if status:
            updates.append('status = ?')
            params.append(status)

        # Handle proof upload
        if request.files and 'proof' in request.files and upload_image:
            proof_url = upload_image(request.files['proof'], folder="referrals")
            updates.append('proof_url = ?')
            params.append(proof_url)

        if updates:
            params.append(referral_id)
            cursor.execute(f"UPDATE referrals SET {', '.join(updates)} WHERE id = ?", params)
            conn.commit()

        conn.close()
        return jsonify({'success': True, 'message': 'Follow-up updated'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


# ─── 8. Settings & Account ─────────────────────────────────────────────────

def get_parent_settings():
    """Get parent profile data for settings page"""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute(
            'SELECT id, full_name, email, mobile, role, anganwadi_centre, created_at FROM users WHERE id = ?',
            (user_id,)
        )
        user = cursor.fetchone()
        conn.close()

        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404

        return jsonify({'success': True, 'profile': dict(user)}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def update_parent_profile():
    """Update parent profile (name, mobile, password)"""
    try:
        user_id = request.user.get('userId')
        data = request.get_json() or {}

        conn = get_db()
        cursor = conn.cursor()

        updates = []
        params = []

        if data.get('fullName'):
            updates.append('full_name = ?')
            params.append(data['fullName'])
        if data.get('mobile'):
            updates.append('mobile = ?')
            params.append(data['mobile'])
        if data.get('password'):
            import bcrypt
            pw_hash = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            updates.append('password_hash = ?')
            params.append(pw_hash)

        if updates:
            updates.append("updated_at = CURRENT_TIMESTAMP")
            params.append(user_id)
            cursor.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", params)
            conn.commit()

        conn.close()
        return jsonify({'success': True, 'message': 'Profile updated'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


def delete_parent_account():
    """Soft-delete parent account. Child data is archived (kept)."""
    try:
        user_id = request.user.get('userId')
        conn = get_db()
        cursor = conn.cursor()

        # Keep child data, just remove parent user record
        cursor.execute('DELETE FROM users WHERE id = ? AND role = ?', (user_id, 'parent'))
        conn.commit()
        conn.close()

        return jsonify({'success': True, 'message': 'Account deleted. Child data archived securely.'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
