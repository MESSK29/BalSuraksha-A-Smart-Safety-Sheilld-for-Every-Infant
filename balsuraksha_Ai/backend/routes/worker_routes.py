from flask import Blueprint
from controllers.child_controller import register_child, get_children, get_child_details, delete_child_record
from controllers.ai_controller import perform_screening, share_with_parent
from controllers.chat_controller import chat, clear_chat, get_chat_history
from controllers.map_controller import get_maps_key, reverse_geocode
from controllers.vaccine_controller import add_vaccine_record, complete_vaccine
from controllers.growth_controller import add_growth_record, get_growth_history
from controllers.dashboard_controller import get_dashboard_metrics, get_notifications
from controllers.ecd_controller import analyze_ecd_risk
from controllers.report_controller import generate_pdf_report, export_children_excel, export_screening_summary
from utils.auth_middleware import token_required

worker_bp = Blueprint('worker', __name__)

# Basic Metrics
worker_bp.route('/metrics', methods=['GET'])(token_required(get_dashboard_metrics))
worker_bp.route('/notifications', methods=['GET'])(token_required(get_notifications))

# Child Management
worker_bp.route('/children', methods=['POST'])(token_required(register_child))
worker_bp.route('/children', methods=['GET'])(token_required(get_children))
worker_bp.route('/children/<int:child_id>', methods=['GET'])(token_required(get_child_details))
worker_bp.route('/children/<int:child_id>', methods=['DELETE'])(token_required(delete_child_record))

# AI screening
worker_bp.route('/screening', methods=['POST'])(token_required(perform_screening))
worker_bp.route('/screening/share', methods=['POST'])(token_required(share_with_parent))

# Chat
worker_bp.route('/chat', methods=['POST'])(token_required(chat))
worker_bp.route('/chat/history', methods=['GET'])(token_required(get_chat_history))
worker_bp.route('/chat/clear', methods=['POST'])(token_required(clear_chat))

# Maps: provide API key to authenticated clients (key served from backend env)
worker_bp.route('/maps/key', methods=['GET'])(token_required(get_maps_key))
worker_bp.route('/maps/reverse', methods=['POST'])(token_required(reverse_geocode))

# ECD Analysis
worker_bp.route('/ecd-analyze', methods=['POST'])(token_required(analyze_ecd_risk))

# Vaccines & Growth
worker_bp.route('/vaccines', methods=['POST'])(token_required(add_vaccine_record))
worker_bp.route('/vaccines/complete', methods=['POST'])(token_required(complete_vaccine))
worker_bp.route('/growth', methods=['POST'])(token_required(add_growth_record))
worker_bp.route('/growth/<int:child_id>', methods=['GET'])(token_required(get_growth_history))

# Reports
worker_bp.route('/reports/pdf/<int:child_id>', methods=['GET'])(token_required(generate_pdf_report))
worker_bp.route('/reports/export', methods=['GET'])(token_required(export_children_excel))
worker_bp.route('/reports/screening-summary', methods=['GET'])(token_required(export_screening_summary))
