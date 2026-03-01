import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import database module
from database.db_config import init_db
from routes.auth_routes import auth_bp
from routes.worker_routes import worker_bp
from routes.parent_routes import parent_bp
from routes.location_routes import location_bp
from routes.supervisor_routes import supervisor_bp

def create_app():
    """Application factory"""
    app = Flask(__name__)
    
    # Configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.getenv('DB_PATH', '../database/balsuraksha.db')}"
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JSON_SORT_KEYS'] = False
    
    # CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Initialize database
    init_db(app)
    
    # Register blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(worker_bp, url_prefix='/api/worker')
    app.register_blueprint(parent_bp, url_prefix='/api/parent')
    app.register_blueprint(location_bp, url_prefix='/api')
    app.register_blueprint(supervisor_bp, url_prefix='/api/supervisor')
    
    # Health check endpoint (also triggers background tasks for demo)
    @app.route('/api/health', methods=['GET'])
    def health():
        from services.graduation_service import process_graduations
        graduated = []
        try:
            graduated = process_graduations()
        except Exception as e:
            print(f"Bkg Task Warning: {e}")
            
        return {
            'status': 'Server is running',
            'graduations_processed': len(graduated),
            'timestamp': str(__import__('datetime').datetime.now().isoformat())
        }, 200
    
    # 404 handler
    @app.errorhandler(404)
    def not_found(error):
        return {'success': False, 'message': 'Endpoint not found'}, 404
    
    # Error handler
    @app.errorhandler(500)
    def internal_error(error):
        return {'success': False, 'message': 'Internal server error'}, 500
    
    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.getenv('PORT', 5000))
    print(f"Balsuraksha_Ai Auth Server running on http://localhost:{port}")
    app.run(debug=True, port=port)
