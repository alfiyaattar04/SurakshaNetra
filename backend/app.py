from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import os
from datetime import datetime
from database import db

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///cyber_incidents.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')

# Initialize extensions
db.init_app(app)
CORS(app)

# Import models and routes
from models.incident import Incident
from models.platform import Platform
from models.sector import Sector
from routes import incidents, platforms, analytics, scrapers, realtime, reports, security_scanner, dashboard
from routes.email_routes import email_bp

# Register blueprints
app.register_blueprint(incidents.bp)
app.register_blueprint(platforms.bp)
app.register_blueprint(analytics.bp)
app.register_blueprint(scrapers.bp)
app.register_blueprint(realtime.bp)
app.register_blueprint(reports.bp)
app.register_blueprint(security_scanner.bp)
app.register_blueprint(email_bp, url_prefix='/api/email')
app.register_blueprint(dashboard.bp)

@app.route('/')
def index():
    from datetime import datetime
    return jsonify({
        'message': 'SurakshaNetra - Indian Cyber Space Incident Monitoring System API',
        'version': '2.1.0',
        'status': 'active',
        'timestamp': datetime.utcnow().isoformat(),
        'endpoints': ['/api/incidents', '/api/platforms', '/api/analytics']
    })

@app.route('/health')
def health():
    return jsonify({
        'status': 'healthy',
        'database': 'connected',
        'timezone': 'IST (UTC+5:30)',
        'timestamp': datetime.utcnow().isoformat()
    })

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5000)
