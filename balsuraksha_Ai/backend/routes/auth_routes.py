from flask import Blueprint

from controllers import auth_controller

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    """User signup endpoint"""
    return auth_controller.signup()

@auth_bp.route('/login', methods=['POST'])
def login():
    """User login endpoint"""
    return auth_controller.login()
