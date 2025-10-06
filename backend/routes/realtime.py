from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from datetime import datetime, timedelta
from sqlalchemy import desc

bp = Blueprint('realtime', __name__, url_prefix='/api/realtime')

@bp.route('/incidents', methods=['GET'])
def get_realtime_incidents():
    """Get real-time active incidents"""
    # Get incidents from last 24 hours
    time_threshold = datetime.utcnow() - timedelta(hours=24)
    
    incidents = Incident.query.filter(
        Incident.is_active == True,
        Incident.created_at >= time_threshold
    ).order_by(desc(Incident.created_at)).limit(50).all()
    
    return jsonify({
        'incidents': [incident.to_dict() for incident in incidents],
        'count': len(incidents),
        'timestamp': datetime.utcnow().isoformat()
    })

@bp.route('/incidents/map', methods=['GET'])
def get_incidents_for_map():
    """Get incidents with location data for map visualization"""
    time_threshold = datetime.utcnow() - timedelta(days=7)
    
    incidents = Incident.query.filter(
        Incident.latitude.isnot(None),
        Incident.longitude.isnot(None),
        Incident.created_at >= time_threshold
    ).all()
    
    map_data = []
    for incident in incidents:
        map_data.append({
            'id': incident.id,
            'title': incident.title,
            'severity': incident.severity,
            'sector': incident.sector,
            'city': incident.city,
            'state': incident.state,
            'latitude': incident.latitude,
            'longitude': incident.longitude,
            'created_at': incident.created_at.isoformat() if incident.created_at else None
        })
    
    return jsonify({
        'incidents': map_data,
        'count': len(map_data),
        'timestamp': datetime.utcnow().isoformat()
    })

@bp.route('/stats/live', methods=['GET'])
def get_live_stats():
    """Get live statistics"""
    now = datetime.utcnow()
    
    # Last hour
    last_hour = now - timedelta(hours=1)
    incidents_last_hour = Incident.query.filter(Incident.created_at >= last_hour).count()
    
    # Last 24 hours
    last_24h = now - timedelta(hours=24)
    incidents_last_24h = Incident.query.filter(Incident.created_at >= last_24h).count()
    
    # Active incidents
    active_incidents = Incident.query.filter_by(is_active=True).count()
    
    # Critical incidents (last 24h)
    critical_24h = Incident.query.filter(
        Incident.created_at >= last_24h,
        Incident.severity == 'critical'
    ).count()
    
    # Recent incidents by state
    recent_by_state = db.session.query(
        Incident.state,
        db.func.count(Incident.id)
    ).filter(
        Incident.created_at >= last_24h,
        Incident.state.isnot(None)
    ).group_by(Incident.state).all()
    
    return jsonify({
        'last_hour': incidents_last_hour,
        'last_24_hours': incidents_last_24h,
        'active_incidents': active_incidents,
        'critical_24h': critical_24h,
        'by_state': dict(recent_by_state),
        'timestamp': now.isoformat()
    })

@bp.route('/incidents/<int:id>/update', methods=['POST'])
def update_incident_status(id):
    """Update incident status for real-time tracking"""
    incident = Incident.query.get_or_404(id)
    data = request.get_json()
    
    if 'is_active' in data:
        incident.is_active = data['is_active']
    
    if 'status' in data:
        incident.status = data['status']
    
    incident.update_count += 1
    incident.last_updated = datetime.utcnow()
    
    db.session.commit()
    
    return jsonify({
        'message': 'Incident updated',
        'incident': incident.to_dict()
    })
