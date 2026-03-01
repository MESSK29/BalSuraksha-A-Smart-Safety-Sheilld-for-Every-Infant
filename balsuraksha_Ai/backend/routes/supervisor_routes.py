"""
Supervisor API Routes
Read-only blueprint for supervisor dashboard endpoints.
"""

from flask import Blueprint
from controllers.supervisor_controller import (
    get_supervisor_overview,
    get_worker_performance,
    get_children_registry,
    get_risk_alerts,
    get_trend_data,
    get_ai_insights
)
from utils.auth_middleware import token_required

supervisor_bp = Blueprint('supervisor', __name__)

# Section 1: Overview KPIs
supervisor_bp.route('/overview', methods=['GET'])(token_required(get_supervisor_overview))

# Section 2: Worker Performance
supervisor_bp.route('/workers', methods=['GET'])(token_required(get_worker_performance))

# Section 3: Children Registry
supervisor_bp.route('/children', methods=['GET'])(token_required(get_children_registry))

# Section 4: Risk Alerts
supervisor_bp.route('/alerts', methods=['GET'])(token_required(get_risk_alerts))

# Section 5: Trend Data
supervisor_bp.route('/trends', methods=['GET'])(token_required(get_trend_data))

# Section 8: AI Insights
supervisor_bp.route('/insights', methods=['GET'])(token_required(get_ai_insights))
