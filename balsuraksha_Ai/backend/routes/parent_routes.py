from flask import Blueprint
from controllers.chat_controller import chat, clear_chat, get_chat_history
from controllers.map_controller import get_maps_key, reverse_geocode
from controllers.ai_controller import perform_screening
from controllers.child_controller import register_child, get_children, get_child_details
from controllers.report_controller import generate_pdf_report
from controllers.parent_dashboard_controller import (
    get_parent_overview,
    get_parent_child_profile,
    update_child_contact,
    get_screening_history,
    get_latest_screening,
    generate_diet_plan,
    get_parent_growth_data,
    get_parent_vaccines,
    get_referrals,
    add_referral_followup,
    get_parent_settings,
    update_parent_profile,
    delete_parent_account,
)
from utils.auth_middleware import token_required

parent_bp = Blueprint('parent', __name__)

# ─── Dashboard Overview ────────────────────────────────────────────────────
parent_bp.route('/overview', methods=['GET'])(token_required(get_parent_overview))

# ─── Child Profile ─────────────────────────────────────────────────────────
parent_bp.route('/child-profile', methods=['GET'])(token_required(get_parent_child_profile))
parent_bp.route('/child-profile', methods=['PUT'])(token_required(update_child_contact))

# ─── AI Screening ──────────────────────────────────────────────────────────
parent_bp.route('/screenings', methods=['GET'])(token_required(get_screening_history))
parent_bp.route('/screenings/latest', methods=['GET'])(token_required(get_latest_screening))
parent_bp.route('/screening', methods=['POST'])(token_required(perform_screening))

# ─── Diet Plan ─────────────────────────────────────────────────────────────
parent_bp.route('/diet-plan', methods=['POST'])(token_required(generate_diet_plan))

# ─── Growth Tracking ──────────────────────────────────────────────────────
parent_bp.route('/growth', methods=['GET'])(token_required(get_parent_growth_data))

# ─── Vaccines ─────────────────────────────────────────────────────────────
parent_bp.route('/vaccines', methods=['GET'])(token_required(get_parent_vaccines))

# ─── Referrals ────────────────────────────────────────────────────────────
parent_bp.route('/referrals', methods=['GET'])(token_required(get_referrals))
parent_bp.route('/referrals/followup', methods=['POST'])(token_required(add_referral_followup))

# ─── Chat ─────────────────────────────────────────────────────────────────
parent_bp.route('/chat', methods=['POST'])(token_required(chat))
parent_bp.route('/chat/history', methods=['GET'])(token_required(get_chat_history))
parent_bp.route('/chat/clear', methods=['POST'])(token_required(clear_chat))
parent_bp.route('/maps/key', methods=['GET'])(token_required(get_maps_key))
parent_bp.route('/maps/reverse', methods=['POST'])(token_required(reverse_geocode))

# ─── Children (legacy) ───────────────────────────────────────────────────
parent_bp.route('/children', methods=['GET'])(token_required(get_children))
parent_bp.route('/children/<int:child_id>', methods=['GET'])(token_required(get_child_details))

# ─── Reports ──────────────────────────────────────────────────────────────
parent_bp.route('/reports/pdf/<int:child_id>', methods=['GET'])(token_required(generate_pdf_report))

# ─── Settings & Account ──────────────────────────────────────────────────
parent_bp.route('/settings', methods=['GET'])(token_required(get_parent_settings))
parent_bp.route('/settings', methods=['PUT'])(token_required(update_parent_profile))
parent_bp.route('/account', methods=['DELETE'])(token_required(delete_parent_account))

# ─── Graduation Archives ──────────────────────────────────────────────────
from controllers.archival_controller import get_parent_archives
parent_bp.route('/archived-reports', methods=['GET'])(token_required(get_parent_archives))
