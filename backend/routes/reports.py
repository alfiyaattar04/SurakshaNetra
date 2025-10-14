from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from datetime import datetime, timedelta

bp = Blueprint('reports', __name__, url_prefix='/api/reports')

def generate_incident_summary(incident):
    """Generate a simple incident summary"""
    return {
        'id': incident.id,
        'title': incident.title,
        'description': incident.description,
        'severity': incident.severity,
        'sector': incident.sector,
        'location': f"{incident.city}, {incident.state}" if incident.city else incident.state or 'India',
        'created_at': incident.created_at.isoformat() if incident.created_at else None,
        'threat_level': calculate_threat_level(incident)
    }

def calculate_threat_level(incident):
    """Calculate threat level for an incident"""
    severity_scores = {'critical': 10, 'high': 7, 'medium': 5, 'low': 3}
    base_score = severity_scores.get(incident.severity, 3)
    
    # Adjust for verification and activity
    if incident.is_verified:
        base_score += 2
    if incident.is_active:
        base_score += 3
        
    return {
        'score': min(base_score, 10),
        'level': 'Critical' if base_score >= 9 else 'High' if base_score >= 7 else 'Medium' if base_score >= 5 else 'Low'
    }

@bp.route('/incident/<int:id>', methods=['GET'])
def get_incident_report(id):
    """Get readable report for a specific incident"""
    incident = Incident.query.get_or_404(id)
    
    report = generate_incident_summary(incident)
    
    return jsonify({
        'report': report,
        'raw_data': incident.to_dict()
    })

@bp.route('/daily', methods=['GET'])
def get_daily_report():
    """Get daily summary report"""
    # Get date parameter or use today
    date_str = request.args.get('date')
    if date_str:
        try:
            target_date = datetime.strptime(date_str, '%Y-%m-%d')
        except:
            target_date = datetime.utcnow()
    else:
        target_date = datetime.utcnow()
    
    # Get incidents for the day
    start_of_day = target_date.replace(hour=0, minute=0, second=0, microsecond=0)
    end_of_day = start_of_day + timedelta(days=1)
    
    incidents = Incident.query.filter(
        Incident.created_at >= start_of_day,
        Incident.created_at < end_of_day
    ).all()
    
    # Generate daily report
    report = {
        'date': target_date.strftime('%Y-%m-%d'),
        'total_incidents': len(incidents),
        'incidents': [generate_incident_summary(inc) for inc in incidents],
        'summary': f"Total of {len(incidents)} incidents detected on {target_date.strftime('%B %d, %Y')}"
    }
    
    return jsonify(report)

@bp.route('/weekly', methods=['GET'])
def get_weekly_report():
    """Get weekly summary report"""
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=7)
    
    incidents = Incident.query.filter(
        Incident.created_at >= start_date,
        Incident.created_at < end_date
    ).all()
    
    # Group by day
    daily_counts = {}
    for incident in incidents:
        day = incident.created_at.strftime('%Y-%m-%d')
        if day not in daily_counts:
            daily_counts[day] = {'total': 0, 'critical': 0, 'high': 0}
        daily_counts[day]['total'] += 1
        if incident.severity == 'critical':
            daily_counts[day]['critical'] += 1
        elif incident.severity == 'high':
            daily_counts[day]['high'] += 1
    
    # Get top incidents
    top_incidents = sorted(
        incidents,
        key=lambda x: calculate_threat_level(x)['score'],
        reverse=True
    )[:10]
    
    report = {
        'title': '📊 Weekly Cyber Security Report',
        'period': f"{start_date.strftime('%B %d')} - {end_date.strftime('%B %d, %Y')}",
        'total_incidents': len(incidents),
        'daily_breakdown': daily_counts,
        'top_threats': [
            generate_incident_summary(inc) for inc in top_incidents
        ],
        'summary': f"Total of {len(incidents)} incidents detected this week.",
        'trend': 'increasing' if len(incidents) > 50 else 'stable'
    }
    
    return jsonify(report)

@bp.route('/sector/<sector_name>', methods=['GET'])
def get_sector_report(sector_name):
    """Get report for specific sector"""
    days = request.args.get('days', 30, type=int)
    date_threshold = datetime.utcnow() - timedelta(days=days)
    
    incidents = Incident.query.filter(
        Incident.sector == sector_name,
        Incident.created_at >= date_threshold
    ).all()
    
    if not incidents:
        return jsonify({
            'sector': sector_name,
            'message': f'No incidents found for {sector_name} in the last {days} days'
        })
    
    # Analyze incidents
    by_severity = {'critical': 0, 'high': 0, 'medium': 0, 'low': 0}
    by_type = {}
    locations = {}
    
    for incident in incidents:
        severity = incident.severity or 'medium'
        by_severity[severity] += 1
        
        inc_type = incident.incident_type or 'unknown'
        by_type[inc_type] = by_type.get(inc_type, 0) + 1
        
        if incident.city:
            locations[incident.city] = locations.get(incident.city, 0) + 1
    
    report = {
        'title': f'📊 {sector_name} Sector Report',
        'period': f'Last {days} days',
        'total_incidents': len(incidents),
        'severity_breakdown': by_severity,
        'incident_types': by_type,
        'affected_locations': locations,
        'recent_incidents': [
            generate_incident_summary(inc)
            for inc in sorted(incidents, key=lambda x: x.created_at, reverse=True)[:5]
        ],
        'risk_assessment': _assess_sector_risk(incidents, by_severity),
        'recommendations': _get_sector_recommendations(sector_name, by_severity)
    }
    
    return jsonify(report)

@bp.route('/location/<location_name>', methods=['GET'])
def get_location_report(location_name):
    """Get report for specific location (city or state)"""
    days = request.args.get('days', 30, type=int)
    date_threshold = datetime.utcnow() - timedelta(days=days)
    
    # Search in both city and state
    incidents = Incident.query.filter(
        db.or_(
            Incident.city == location_name,
            Incident.state == location_name
        ),
        Incident.created_at >= date_threshold
    ).all()
    
    if not incidents:
        return jsonify({
            'location': location_name,
            'message': f'No incidents found for {location_name} in the last {days} days'
        })
    
    report = {
        'title': f'📍 {location_name} Location Report',
        'period': f'Last {days} days',
        'total_incidents': len(incidents),
        'incidents': [
            generate_incident_summary(inc) for inc in incidents
        ]
    }
    
    return jsonify(report)

@bp.route('/executive-summary', methods=['GET'])
def get_executive_summary():
    """Get executive summary for leadership"""
    days = request.args.get('days', 7, type=int)
    date_threshold = datetime.utcnow() - timedelta(days=days)
    
    incidents = Incident.query.filter(
        Incident.created_at >= date_threshold
    ).all()
    
    # Key metrics
    total = len(incidents)
    critical = len([i for i in incidents if i.severity == 'critical'])
    high = len([i for i in incidents if i.severity == 'high'])
    active = len([i for i in incidents if i.is_active])
    
    # Sector breakdown
    sectors = {}
    for incident in incidents:
        sector = incident.sector or 'General'
        sectors[sector] = sectors.get(sector, 0) + 1
    
    # Top threats
    top_threats = sorted(
        incidents,
        key=lambda x: calculate_threat_level(x)['score'],
        reverse=True
    )[:3]
    
    summary = {
        'title': '📊 Executive Summary',
        'period': f'Last {days} days',
        'key_metrics': {
            'total_incidents': total,
            'critical_incidents': critical,
            'high_severity': high,
            'active_threats': active
        },
        'status': _get_overall_status(critical, high, total),
        'top_affected_sectors': dict(sorted(sectors.items(), key=lambda x: x[1], reverse=True)[:5]),
        'top_3_threats': [
            {
                'title': inc.title,
                'severity': inc.severity,
                'sector': inc.sector,
                'location': f"{inc.city}, {inc.state}" if inc.city else inc.state or 'India',
                'threat_level': calculate_threat_level(inc)
            }
            for inc in top_threats
        ],
        'recommendations': [
            '🔒 Maintain heightened security posture',
            '📊 Continue monitoring threat landscape',
            '🎓 Ensure staff security awareness',
            '🔍 Regular security audits recommended'
        ]
    }
    
    return jsonify(summary)

def _assess_sector_risk(incidents, by_severity):
    """Assess risk level for a sector"""
    total = len(incidents)
    critical = by_severity['critical']
    high = by_severity['high']
    
    if critical > 5 or (critical > 0 and total > 20):
        return {
            'level': 'CRITICAL',
            'description': 'Sector under significant threat. Immediate action required.',
            'color': 'red'
        }
    elif high > 10 or (critical > 0 and high > 5):
        return {
            'level': 'HIGH',
            'description': 'Elevated threat level. Enhanced monitoring recommended.',
            'color': 'orange'
        }
    elif total > 15:
        return {
            'level': 'MEDIUM',
            'description': 'Moderate threat activity. Standard security measures in place.',
            'color': 'yellow'
        }
    else:
        return {
            'level': 'LOW',
            'description': 'Normal threat level. Continue standard monitoring.',
            'color': 'green'
        }

def _get_sector_recommendations(sector, by_severity):
    """Get sector-specific recommendations"""
    recommendations = []
    
    if by_severity['critical'] > 0:
        recommendations.append('🚨 Immediate incident response required')
    
    sector_specific = {
        'Banking & Finance': [
            '💳 Monitor all financial transactions',
            '🔐 Implement multi-factor authentication',
            '📊 Review access logs regularly'
        ],
        'Healthcare': [
            '🏥 Ensure patient data protection',
            '💾 Verify backup systems',
            '🔒 Restrict access to medical records'
        ],
        'Government': [
            '🏛️ Coordinate with CERT-In',
            '🔐 Strengthen access controls',
            '📢 Brief relevant stakeholders'
        ],
        'Defense': [
            '🛡️ Enhanced threat monitoring',
            '🔍 Conduct security audits',
            '📞 Coordinate with intelligence agencies'
        ]
    }
    
    recommendations.extend(sector_specific.get(sector, [
        '🔒 Review security policies',
        '🎓 Conduct security training',
        '🔍 Regular vulnerability assessments'
    ]))
    
    return recommendations[:5]

def _get_overall_status(critical, high, total):
    """Get overall security status"""
    if critical > 5:
        return {
            'level': 'CRITICAL',
            'message': '🔴 Multiple critical threats active. Immediate attention required.',
            'color': 'red'
        }
    elif critical > 0 or high > 10:
        return {
            'level': 'ELEVATED',
            'message': '🟠 Elevated threat level. Enhanced monitoring in effect.',
            'color': 'orange'
        }
    elif total > 20:
        return {
            'level': 'MODERATE',
            'message': '🟡 Moderate activity. Standard security measures active.',
            'color': 'yellow'
        }
    else:
        return {
            'level': 'NORMAL',
            'message': '🟢 Normal operations. Continue standard monitoring.',
            'color': 'green'
        }
