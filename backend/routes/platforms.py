from flask import Blueprint, jsonify, request
from database import db
from models.platform import Platform
from datetime import datetime
import random

bp = Blueprint('platforms', __name__, url_prefix='/api/platforms')

@bp.route('/', methods=['GET'])
def get_platforms():
    """Get all platforms"""
    platforms = Platform.query.order_by(Platform.relevance_score.desc()).all()
    
    # If no platforms in database, return sample data
    if len(platforms) == 0:
        sample_platforms = generate_sample_platforms()
        return jsonify(sample_platforms)
    
    return jsonify([platform.to_dict() for platform in platforms])

@bp.route('/<int:id>', methods=['GET'])
def get_platform(id):
    """Get a specific platform by ID"""
    platform = Platform.query.get_or_404(id)
    return jsonify(platform.to_dict())

@bp.route('/', methods=['POST'])
def create_platform():
    """Create a new platform"""
    data = request.get_json()
    
    platform = Platform(
        name=data.get('name'),
        url=data.get('url'),
        platform_type=data.get('platform_type'),
        discovered_by_ml=data.get('discovered_by_ml', False),
        relevance_score=data.get('relevance_score', 0.0),
        scraping_frequency=data.get('scraping_frequency', 3600),
        scraper_config=data.get('scraper_config')
    )
    
    db.session.add(platform)
    db.session.commit()
    
    return jsonify(platform.to_dict()), 201

@bp.route('/<int:id>', methods=['PUT'])
def update_platform(id):
    """Update a platform"""
    platform = Platform.query.get_or_404(id)
    data = request.get_json()
    
    for key, value in data.items():
        if hasattr(platform, key):
            setattr(platform, key, value)
    
    platform.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(platform.to_dict())

@bp.route('/<int:id>', methods=['DELETE'])
def delete_platform(id):
    """Delete a platform"""
    platform = Platform.query.get_or_404(id)
    db.session.delete(platform)
    db.session.commit()
    
    return jsonify({'message': 'Platform deleted successfully'}), 200

@bp.route('/stats', methods=['GET'])
def get_stats():
    """Get platform statistics"""
    total = Platform.query.count()
    active = Platform.query.filter_by(is_active=True).count()
    ml_discovered = Platform.query.filter_by(discovered_by_ml=True).count()
    
    # By type
    type_stats = db.session.query(
        Platform.platform_type, db.func.count(Platform.id)
    ).group_by(Platform.platform_type).all()
    
    return jsonify({
        'total': total,
        'active': active,
        'ml_discovered': ml_discovered,
        'by_type': dict(type_stats)
    })

def generate_sample_platforms():
    """Generate sample platforms for demonstration"""
    sample_platforms = [
        {
            'id': 1,
            'name': 'CERT-In Advisory Feed',
            'url': 'https://cert-in.org.in/advisories',
            'platform_type': 'cert_in',
            'is_active': True,
            'discovered_by_ml': False,
            'relevance_score': 0.95,
            'scraping_frequency': 1800,  # 30 minutes
            'total_incidents_found': random.randint(150, 300),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        },
        {
            'id': 2,
            'name': 'GitHub Security Advisories',
            'url': 'https://github.com/advisories',
            'platform_type': 'github',
            'is_active': True,
            'discovered_by_ml': True,
            'relevance_score': 0.88,
            'scraping_frequency': 3600,  # 1 hour
            'total_incidents_found': random.randint(200, 400),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        },
        {
            'id': 3,
            'name': 'Cyber Security News India',
            'url': 'https://cybersecuritynews.com/india',
            'platform_type': 'news',
            'is_active': True,
            'discovered_by_ml': False,
            'relevance_score': 0.82,
            'scraping_frequency': 2700,  # 45 minutes
            'total_incidents_found': random.randint(100, 250),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        },
        {
            'id': 4,
            'name': 'Twitter Cyber Threats',
            'url': 'https://twitter.com/search?q=cyber+threat+india',
            'platform_type': 'twitter',
            'is_active': True,
            'discovered_by_ml': True,
            'relevance_score': 0.75,
            'scraping_frequency': 900,  # 15 minutes
            'total_incidents_found': random.randint(80, 180),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        },
        {
            'id': 5,
            'name': 'Indian Cyber Security Forum',
            'url': 'https://cybersecurity-forum.in/threats',
            'platform_type': 'forum',
            'is_active': True,
            'discovered_by_ml': False,
            'relevance_score': 0.70,
            'scraping_frequency': 5400,  # 90 minutes
            'total_incidents_found': random.randint(50, 120),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        },
        {
            'id': 6,
            'name': 'National Vulnerability Database',
            'url': 'https://nvd.nist.gov/vuln/search',
            'platform_type': 'cert_in',
            'is_active': False,
            'discovered_by_ml': True,
            'relevance_score': 0.92,
            'scraping_frequency': 7200,  # 2 hours
            'total_incidents_found': random.randint(300, 500),
            'last_scraped': datetime.utcnow().isoformat(),
            'created_at': datetime.utcnow().isoformat(),
            'updated_at': datetime.utcnow().isoformat()
        }
    ]
    
    return sample_platforms
