from flask import Blueprint, jsonify, request
from database import db
from models.platform import Platform
from scrapers.scraper_manager import ScraperManager
from datetime import datetime

bp = Blueprint('scrapers', __name__, url_prefix='/api/scrapers')

scraper_manager = ScraperManager()

@bp.route('/start', methods=['POST'])
def start_scraping():
    """Start scraping for a specific platform or all active platforms"""
    data = request.get_json()
    platform_id = data.get('platform_id')
    
    if platform_id:
        platform = Platform.query.get_or_404(platform_id)
        result = scraper_manager.scrape_platform(platform)
        return jsonify(result)
    else:
        # Start scraping all active platforms
        active_platforms = Platform.query.filter_by(is_active=True).all()
        results = []
        for platform in active_platforms:
            result = scraper_manager.scrape_platform(platform)
            results.append(result)
        return jsonify({'results': results})

@bp.route('/stop', methods=['POST'])
def stop_scraping():
    """Stop all scraping tasks"""
    scraper_manager.stop_all()
    return jsonify({'message': 'All scraping tasks stopped'})

@bp.route('/status', methods=['GET'])
def get_status():
    """Get scraping status"""
    status = scraper_manager.get_status()
    return jsonify(status)

@bp.route('/logs', methods=['GET'])
def get_logs():
    """Get scraping logs"""
    limit = request.args.get('limit', 100, type=int)
    logs = scraper_manager.get_logs(limit)
    return jsonify({'logs': logs})
