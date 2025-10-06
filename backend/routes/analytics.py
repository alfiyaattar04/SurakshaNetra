from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from models.sector import Sector
from datetime import datetime, timedelta
from sqlalchemy import func, extract

bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')

@bp.route('/dashboard', methods=['GET'])
def get_dashboard_data():
    """Get comprehensive dashboard analytics"""
    
    # Time range filter
    days = request.args.get('days', 30, type=int)
    date_threshold = datetime.utcnow() - timedelta(days=days)
    
    # Total incidents
    total_incidents = Incident.query.filter(Incident.created_at >= date_threshold).count()
    
    # Critical incidents
    critical_incidents = Incident.query.filter(
        Incident.created_at >= date_threshold,
        Incident.severity == 'critical'
    ).count()
    
    # Incidents by severity
    severity_data = db.session.query(
        Incident.severity,
        func.count(Incident.id)
    ).filter(
        Incident.created_at >= date_threshold
    ).group_by(Incident.severity).all()
    
    # Incidents by sector
    sector_data = db.session.query(
        Incident.sector,
        func.count(Incident.id)
    ).filter(
        Incident.created_at >= date_threshold
    ).group_by(Incident.sector).order_by(func.count(Incident.id).desc()).limit(10).all()
    
    # Incidents by type
    type_data = db.session.query(
        Incident.incident_type,
        func.count(Incident.id)
    ).filter(
        Incident.created_at >= date_threshold
    ).group_by(Incident.incident_type).all()
    
    # Timeline data (daily)
    timeline_data = db.session.query(
        func.date(Incident.created_at).label('date'),
        func.count(Incident.id).label('count')
    ).filter(
        Incident.created_at >= date_threshold
    ).group_by(func.date(Incident.created_at)).order_by('date').all()
    
    # Top APT groups
    apt_data = db.session.query(
        Incident.apt_group,
        func.count(Incident.id)
    ).filter(
        Incident.created_at >= date_threshold,
        Incident.apt_group.isnot(None)
    ).group_by(Incident.apt_group).order_by(func.count(Incident.id).desc()).limit(10).all()
    
    # Recent high-severity incidents
    recent_critical = Incident.query.filter(
        Incident.created_at >= date_threshold,
        Incident.severity.in_(['critical', 'high'])
    ).order_by(Incident.created_at.desc()).limit(5).all()
    
    return jsonify({
        'summary': {
            'total_incidents': total_incidents,
            'critical_incidents': critical_incidents,
            'time_range_days': days
        },
        'severity_distribution': [{'severity': s, 'count': c} for s, c in severity_data],
        'sector_distribution': [{'sector': s, 'count': c} for s, c in sector_data],
        'type_distribution': [{'type': t, 'count': c} for t, c in type_data],
        'timeline': [{'date': str(d), 'count': c} for d, c in timeline_data],
        'top_apt_groups': [{'apt_group': a, 'count': c} for a, c in apt_data],
        'recent_critical': [incident.to_dict() for incident in recent_critical]
    })

@bp.route('/trends', methods=['GET'])
def get_trends():
    """Get trend analysis"""
    
    # Compare last 30 days vs previous 30 days
    now = datetime.utcnow()
    last_30 = now - timedelta(days=30)
    previous_60 = now - timedelta(days=60)
    
    current_period = Incident.query.filter(Incident.created_at >= last_30).count()
    previous_period = Incident.query.filter(
        Incident.created_at >= previous_60,
        Incident.created_at < last_30
    ).count()
    
    change_percent = ((current_period - previous_period) / previous_period * 100) if previous_period > 0 else 0
    
    # Severity trends
    severity_trend = {}
    for severity in ['low', 'medium', 'high', 'critical']:
        current = Incident.query.filter(
            Incident.created_at >= last_30,
            Incident.severity == severity
        ).count()
        previous = Incident.query.filter(
            Incident.created_at >= previous_60,
            Incident.created_at < last_30,
            Incident.severity == severity
        ).count()
        severity_trend[severity] = {
            'current': current,
            'previous': previous,
            'change': current - previous
        }
    
    return jsonify({
        'overall_trend': {
            'current_period': current_period,
            'previous_period': previous_period,
            'change_percent': round(change_percent, 2)
        },
        'severity_trends': severity_trend
    })

@bp.route('/sectors', methods=['GET'])
def get_sector_analysis():
    """Get detailed sector analysis"""
    
    sectors = db.session.query(
        Incident.sector,
        func.count(Incident.id).label('total'),
        func.sum(func.case((Incident.severity == 'critical', 1), else_=0)).label('critical'),
        func.sum(func.case((Incident.severity == 'high', 1), else_=0)).label('high')
    ).group_by(Incident.sector).all()
    
    return jsonify([{
        'sector': s,
        'total_incidents': t,
        'critical_incidents': c,
        'high_incidents': h
    } for s, t, c, h in sectors])

@bp.route('/apt-groups', methods=['GET'])
def get_apt_analysis():
    """Get APT group analysis"""
    
    apt_groups = db.session.query(
        Incident.apt_group,
        func.count(Incident.id).label('incidents'),
        func.count(func.distinct(Incident.sector)).label('sectors_targeted')
    ).filter(
        Incident.apt_group.isnot(None)
    ).group_by(Incident.apt_group).order_by(func.count(Incident.id).desc()).all()
    
    return jsonify([{
        'apt_group': a,
        'total_incidents': i,
        'sectors_targeted': s
    } for a, i, s in apt_groups])
