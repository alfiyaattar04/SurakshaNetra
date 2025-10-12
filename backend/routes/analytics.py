from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from models.sector import Sector
from datetime import datetime, timedelta
from sqlalchemy import func, extract
import random

bp = Blueprint('analytics', __name__, url_prefix='/api/analytics')

@bp.route('/dashboard', methods=['GET'])
def get_dashboard_data():
    """Get comprehensive dashboard analytics"""
    
    # Time range filter
    days = request.args.get('days', 30, type=int)
    date_threshold = datetime.utcnow() - timedelta(days=days)
    
    # Try to get real data first
    total_incidents = Incident.query.filter(Incident.created_at >= date_threshold).count()
    
    # If no real data, provide sample data for demonstration
    if total_incidents == 0:
        return jsonify({
            'summary': {
                'total_incidents': random.randint(150, 300),
                'critical_incidents': random.randint(10, 25),
                'time_range_days': days,
                'active_threats': random.randint(5, 15),
                'resolved_incidents': random.randint(120, 280)
            },
            'severity_distribution': [
                {'severity': 'critical', 'count': random.randint(10, 25)},
                {'severity': 'high', 'count': random.randint(25, 50)},
                {'severity': 'medium', 'count': random.randint(40, 80)},
                {'severity': 'low', 'count': random.randint(60, 120)}
            ],
            'sector_distribution': [
                {'sector': 'Technology', 'count': random.randint(20, 60)},
                {'sector': 'Finance', 'count': random.randint(15, 50)},
                {'sector': 'Healthcare', 'count': random.randint(10, 40)},
                {'sector': 'Government', 'count': random.randint(12, 35)},
                {'sector': 'Education', 'count': random.randint(8, 30)},
                {'sector': 'Retail', 'count': random.randint(6, 25)},
                {'sector': 'Manufacturing', 'count': random.randint(5, 20)},
                {'sector': 'Energy', 'count': random.randint(4, 18)}
            ],
            'type_distribution': [
                {'type': 'Malware', 'count': random.randint(30, 60)},
                {'type': 'Phishing', 'count': random.randint(25, 50)},
                {'type': 'Data Breach', 'count': random.randint(20, 40)},
                {'type': 'DDoS', 'count': random.randint(15, 35)},
                {'type': 'Vulnerability', 'count': random.randint(10, 30)},
                {'type': 'Fraud', 'count': random.randint(8, 25)},
                {'type': 'APT', 'count': random.randint(5, 20)},
                {'type': 'Supply Chain', 'count': random.randint(3, 15)},
                {'type': 'Insider Threat', 'count': random.randint(2, 12)},
                {'type': 'Other', 'count': random.randint(5, 18)}
            ],
            'timeline': generate_timeline_data(days),
            'top_apt_groups': [
                {'apt_group': 'APT29', 'count': random.randint(8, 20)},
                {'apt_group': 'APT28', 'count': random.randint(6, 18)},
                {'apt_group': 'Lazarus Group', 'count': random.randint(5, 15)},
                {'apt_group': 'APT1', 'count': random.randint(4, 12)},
                {'apt_group': 'Carbanak', 'count': random.randint(3, 10)}
            ],
            'recent_critical': generate_recent_incidents()
        })
    
    # Real data logic (when incidents exist)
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

def generate_timeline_data(days):
    """Generate sample timeline data"""
    timeline = []
    end_date = datetime.utcnow()
    
    for i in range(days):
        date = end_date - timedelta(days=i)
        timeline.append({
            'date': date.strftime('%Y-%m-%d'),
            'count': random.randint(2, 15)
        })
    
    return list(reversed(timeline))

def generate_recent_incidents():
    """Generate sample recent incidents"""
    incident_types = ['Malware Attack', 'Phishing Campaign', 'Data Breach', 'DDoS Attack', 'Vulnerability Exploit']
    severities = ['critical', 'high', 'medium', 'low']
    
    incidents = []
    for i in range(5):
        incidents.append({
            'id': f'INC-{2024000 + i}',
            'title': f'{random.choice(incident_types)} - Target {i+1}',
            'severity': random.choice(severities),
            'created_at': (datetime.utcnow() - timedelta(hours=random.randint(1, 72))).isoformat(),
            'sector': random.choice(['Technology', 'Finance', 'Healthcare', 'Government']),
            'location': random.choice(['Mumbai', 'Delhi', 'Bangalore', 'Chennai'])
        })
    
    return incidents
