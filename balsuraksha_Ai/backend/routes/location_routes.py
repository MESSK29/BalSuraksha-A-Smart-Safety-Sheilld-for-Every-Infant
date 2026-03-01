from flask import Blueprint
from controllers.location_controller import reverse_geocode, test_geocoding_api
from utils.auth_middleware import token_required

location_bp = Blueprint('location', __name__)

# Secure reverse-geocode endpoint used by frontend (workers & parents)
location_bp.route('/location/reverse-geocode', methods=['POST'])(token_required(reverse_geocode))

# Diagnostic test endpoint (for troubleshooting - requires auth)
location_bp.route('/location/test-geocoding', methods=['GET'])(token_required(test_geocoding_api))
