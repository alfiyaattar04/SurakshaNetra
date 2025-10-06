from flask import Blueprint, jsonify, request
from database import db
from models.platform import Platform
from datetime import datetime

bp = Blueprint('platforms', __name__, url_prefix='/api/platforms')

@bp.route('/', methods=['GET'])
def get_platforms():
    """Get all platforms"""
    platforms = Platform.query.order_by(Platform.relevance_score.desc()).all()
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
