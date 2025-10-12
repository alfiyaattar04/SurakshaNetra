from flask import Blueprint, jsonify, request
from datetime import datetime, timedelta
import random

bp = Blueprint('dashboard', __name__, url_prefix='/api')

@bp.route('/analytics/dashboard')
def get_dashboard_data():
    """Get dashboard analytics data"""
    try:
        days = request.args.get('days', 30, type=int)
        
        # Generate sample dashboard data for demonstration
        # In a real application, this would query actual incident data
        dashboard_data = {
            'summary': {
                'total_incidents': random.randint(150, 300),
                'active_threats': random.randint(5, 25),
                'resolved_incidents': random.randint(120, 280),
                'critical_alerts': random.randint(2, 8)
            },
            'timeline_data': generate_timeline_data(days),
            'attack_types': generate_attack_types_data(),
            'sector_distribution': generate_sector_data(),
            'recent_incidents': generate_recent_incidents(),
            'threat_levels': {
                'critical': random.randint(5, 15),
                'high': random.randint(20, 40),
                'medium': random.randint(30, 60),
                'low': random.randint(40, 80)
            },
            'geographic_data': generate_geographic_data()
        }
        
        return jsonify({
            'success': True,
            'data': dashboard_data
        }), 200
        
    except Exception as e:
        print(f"Dashboard data error: {e}")
        return jsonify({
            'success': False,
            'message': 'Failed to fetch dashboard data'
        }), 500

@bp.route('/incidents/stats')
def get_incident_stats():
    """Get incident statistics"""
    try:
        stats = {
            'total_incidents': random.randint(200, 400),
            'incidents_today': random.randint(5, 20),
            'incidents_this_week': random.randint(30, 80),
            'incidents_this_month': random.randint(100, 200),
            'resolution_rate': round(random.uniform(75, 95), 1),
            'average_response_time': random.randint(15, 45),  # minutes
            'top_attack_types': [
                {'name': 'Malware', 'count': random.randint(40, 80)},
                {'name': 'Phishing', 'count': random.randint(30, 60)},
                {'name': 'Data Breach', 'count': random.randint(20, 50)},
                {'name': 'DDoS', 'count': random.randint(15, 40)},
                {'name': 'Vulnerability', 'count': random.randint(10, 30)}
            ],
            'severity_distribution': {
                'critical': random.randint(10, 25),
                'high': random.randint(25, 50),
                'medium': random.randint(40, 80),
                'low': random.randint(60, 120)
            }
        }
        
        return jsonify({
            'success': True,
            'data': stats
        }), 200
        
    except Exception as e:
        print(f"Incident stats error: {e}")
        return jsonify({
            'success': False,
            'message': 'Failed to fetch incident statistics'
        }), 500

def generate_timeline_data(days):
    """Generate timeline data for the specified number of days"""
    timeline = []
    end_date = datetime.now()
    
    for i in range(days):
        date = end_date - timedelta(days=i)
        timeline.append({
            'date': date.strftime('%Y-%m-%d'),
            'incidents': random.randint(2, 15),
            'resolved': random.randint(1, 12),
            'critical': random.randint(0, 3)
        })
    
    return list(reversed(timeline))

def generate_attack_types_data():
    """Generate attack types distribution data"""
    attack_types = [
        'Malware', 'Phishing', 'Data Breach', 'Fraud', 'Vulnerability',
        'APT', 'DDoS', 'Supply Chain', 'Insider Threat', 'Other'
    ]
    
    return [
        {'name': attack_type, 'value': random.randint(10, 50)}
        for attack_type in attack_types
    ]

def generate_sector_data():
    """Generate sector distribution data"""
    sectors = [
        'Technology', 'Finance', 'Healthcare', 'Government',
        'Education', 'Retail', 'Manufacturing', 'Energy'
    ]
    
    return [
        {'name': sector, 'value': random.randint(15, 60)}
        for sector in sectors
    ]

def generate_recent_incidents():
    """Generate recent incidents data"""
    incident_types = ['Malware Attack', 'Phishing Campaign', 'Data Breach', 'DDoS Attack', 'Vulnerability Exploit']
    severities = ['Critical', 'High', 'Medium', 'Low']
    statuses = ['Active', 'Investigating', 'Resolved', 'Monitoring']
    
    incidents = []
    for i in range(10):
        incidents.append({
            'id': f'INC-{2024000 + i}',
            'title': f'{random.choice(incident_types)} - Target {i+1}',
            'severity': random.choice(severities),
            'status': random.choice(statuses),
            'timestamp': (datetime.now() - timedelta(hours=random.randint(1, 72))).isoformat(),
            'affected_systems': random.randint(1, 10),
            'location': random.choice(['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune'])
        })
    
    return incidents

def generate_geographic_data():
    """Generate geographic distribution data"""
    states = [
        'Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana',
        'Gujarat', 'Rajasthan', 'West Bengal', 'Uttar Pradesh', 'Punjab'
    ]
    
    return [
        {'state': state, 'incidents': random.randint(5, 40)}
        for state in states
    ]

@bp.route('/analytics/trends')
def get_trends():
    """Get trend analysis data"""
    try:
        trends = {
            'incident_trend': 'increasing',  # increasing, decreasing, stable
            'trend_percentage': round(random.uniform(5, 25), 1),
            'monthly_comparison': {
                'current_month': random.randint(80, 120),
                'previous_month': random.randint(60, 100),
                'change_percentage': round(random.uniform(-10, 30), 1)
            },
            'emerging_threats': [
                'AI-powered phishing attacks',
                'Supply chain vulnerabilities',
                'Cloud misconfigurations',
                'IoT device compromises'
            ]
        }
        
        return jsonify({
            'success': True,
            'data': trends
        }), 200
        
    except Exception as e:
        print(f"Trends data error: {e}")
        return jsonify({
            'success': False,
            'message': 'Failed to fetch trends data'
        }), 500

@bp.route('/analytics/sectors')
def get_sector_analysis():
    """Get sector-wise analysis"""
    try:
        sectors = generate_sector_data()
        
        return jsonify({
            'success': True,
            'data': sectors
        }), 200
        
    except Exception as e:
        print(f"Sector analysis error: {e}")
        return jsonify({
            'success': False,
            'message': 'Failed to fetch sector analysis'
        }), 500

@bp.route('/analytics/attack-types')
def get_attack_types_analysis():
    """Get attack types analysis"""
    try:
        attack_types = generate_attack_types_data()
        
        return jsonify({
            'success': True,
            'data': attack_types
        }), 200
        
    except Exception as e:
        print(f"Attack types analysis error: {e}")
        return jsonify({
            'success': False,
            'message': 'Failed to fetch attack types analysis'
        }), 500
