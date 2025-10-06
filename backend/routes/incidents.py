from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from datetime import datetime, timedelta

bp = Blueprint('incidents', __name__, url_prefix='/api/incidents')

@bp.route('/', methods=['GET'])
def get_incidents():
    """Get all incidents with filtering and pagination"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    
    # Filters
    severity = request.args.get('severity')
    sector = request.args.get('sector')
    incident_type = request.args.get('type')
    status = request.args.get('status')
    days = request.args.get('days', type=int)
    
    query = Incident.query
    
    if severity:
        query = query.filter_by(severity=severity)
    if sector:
        query = query.filter_by(sector=sector)
    if incident_type:
        query = query.filter_by(incident_type=incident_type)
    if status:
        query = query.filter_by(status=status)
    if days:
        date_threshold = datetime.utcnow() - timedelta(days=days)
        query = query.filter(Incident.created_at >= date_threshold)
    
    # Order by most recent
    query = query.order_by(Incident.created_at.desc())
    
    # Paginate
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'incidents': [incident.to_dict() for incident in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

@bp.route('/<int:id>', methods=['GET'])
def get_incident(id):
    """Get a specific incident by ID"""
    incident = Incident.query.get_or_404(id)
    return jsonify(incident.to_dict())

@bp.route('/', methods=['POST'])
def create_incident():
    """Create a new incident"""
    data = request.get_json()
    
    incident = Incident(
        title=data.get('title'),
        description=data.get('description'),
        source_url=data.get('source_url'),
        source_platform=data.get('source_platform'),
        incident_type=data.get('incident_type'),
        severity=data.get('severity'),
        sector=data.get('sector'),
        apt_group=data.get('apt_group'),
        threat_actors=data.get('threat_actors'),
        indicators=data.get('indicators'),
        target_organization=data.get('target_organization'),
        affected_region=data.get('affected_region'),
        confidence_score=data.get('confidence_score')
    )
    
    db.session.add(incident)
    db.session.commit()
    
    return jsonify(incident.to_dict()), 201

@bp.route('/<int:id>', methods=['PUT'])
def update_incident(id):
    """Update an incident"""
    incident = Incident.query.get_or_404(id)
    data = request.get_json()
    
    for key, value in data.items():
        if hasattr(incident, key):
            setattr(incident, key, value)
    
    incident.updated_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify(incident.to_dict())

@bp.route('/<int:id>', methods=['DELETE'])
def delete_incident(id):
    """Delete an incident"""
    incident = Incident.query.get_or_404(id)
    db.session.delete(incident)
    db.session.commit()
    
    return jsonify({'message': 'Incident deleted successfully'}), 200

@bp.route('/stats', methods=['GET'])
def get_stats():
    """Get incident statistics"""
    total = Incident.query.count()
    
    # By severity
    severity_stats = db.session.query(
        Incident.severity, db.func.count(Incident.id)
    ).group_by(Incident.severity).all()
    
    # By sector
    sector_stats = db.session.query(
        Incident.sector, db.func.count(Incident.id)
    ).group_by(Incident.sector).all()
    
    # By type
    type_stats = db.session.query(
        Incident.incident_type, db.func.count(Incident.id)
    ).group_by(Incident.incident_type).all()
    
    # Recent (last 7 days)
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent = Incident.query.filter(Incident.created_at >= seven_days_ago).count()
    
    return jsonify({
        'total': total,
        'recent_7_days': recent,
        'by_severity': dict(severity_stats),
        'by_sector': dict(sector_stats),
        'by_type': dict(type_stats)
    })
