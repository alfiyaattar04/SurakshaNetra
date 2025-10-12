from flask import Blueprint, jsonify, request
from database import db
from models.incident import Incident
from datetime import datetime, timedelta
from sqlalchemy import desc
import random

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
    
    # If no real incidents, provide sample data
    if len(incidents) == 0:
        sample_incidents = generate_sample_incidents()
        return jsonify({
            'incidents': sample_incidents,
            'count': len(sample_incidents),
            'timestamp': datetime.utcnow().isoformat()
        })
    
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
    
    # If no real incidents, provide sample map data
    if len(incidents) == 0:
        sample_map_data = generate_sample_map_incidents()
        return jsonify({
            'incidents': sample_map_data,
            'count': len(sample_map_data),
            'timestamp': datetime.utcnow().isoformat()
        })
    
    # Real data logic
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
    
    # Check if we have real data
    total_incidents = Incident.query.count()
    
    # If no real data, provide sample statistics
    if total_incidents == 0:
        return jsonify({
            'last_hour': random.randint(2, 8),
            'last_24_hours': random.randint(15, 35),
            'active_incidents': random.randint(8, 20),
            'critical_24h': random.randint(1, 5),
            'by_state': {
                'Maharashtra': random.randint(3, 8),
                'Delhi': random.randint(2, 6),
                'Karnataka': random.randint(2, 5),
                'Tamil Nadu': random.randint(1, 4),
                'Gujarat': random.randint(1, 3),
                'West Bengal': random.randint(1, 3),
                'Telangana': random.randint(1, 4),
                'Rajasthan': random.randint(0, 2),
                'Uttar Pradesh': random.randint(1, 3),
                'Punjab': random.randint(0, 2)
            },
            'timestamp': now.isoformat()
        })
    
    # Real data logic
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

def generate_sample_incidents():
    """Generate sample live incidents for demonstration"""
    incident_types = [
        'Malware Attack Detected',
        'Phishing Campaign Active',
        'Data Breach Attempt',
        'DDoS Attack in Progress',
        'Vulnerability Exploitation',
        'Ransomware Activity',
        'Suspicious Network Traffic',
        'Unauthorized Access Attempt',
        'SQL Injection Attack',
        'Cross-Site Scripting (XSS)'
    ]
    
    severities = ['critical', 'high', 'medium', 'low']
    sectors = ['Technology', 'Finance', 'Healthcare', 'Government', 'Education', 'Retail']
    cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad']
    states = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat', 'West Bengal', 'Rajasthan']
    
    incidents = []
    num_incidents = random.randint(8, 15)
    
    for i in range(num_incidents):
        # Generate timestamp within last 24 hours
        hours_ago = random.randint(1, 24)
        timestamp = datetime.utcnow() - timedelta(hours=hours_ago)
        
        incident = {
            'id': f'LIVE-{2024000 + i}',
            'title': random.choice(incident_types),
            'description': f'Active security incident detected and being monitored. Incident #{2024000 + i}',
            'severity': random.choice(severities),
            'sector': random.choice(sectors),
            'city': random.choice(cities),
            'state': random.choice(states),
            'country': 'India',
            'status': 'active',
            'is_active': True,
            'created_at': timestamp.isoformat(),
            'last_updated': timestamp.isoformat(),
            'source': 'Live Monitor',
            'confidence_score': round(random.uniform(0.7, 0.95), 2),
            'affected_systems': random.randint(1, 50),
            'incident_type': random.choice(['malware', 'phishing', 'data_breach', 'ddos', 'vulnerability']),
            'tags': ['live', 'active', 'monitoring']
        }
        incidents.append(incident)
    
    # Sort by timestamp (newest first)
    incidents.sort(key=lambda x: x['created_at'], reverse=True)
    
    return incidents

def generate_sample_map_incidents():
    """Generate sample incidents with accurate Indian city coordinates for map visualization"""
    
    # Major Indian cities with accurate coordinates
    indian_cities = [
        {'city': 'Mumbai', 'state': 'Maharashtra', 'lat': 19.0760, 'lon': 72.8777},
        {'city': 'Delhi', 'state': 'Delhi', 'lat': 28.7041, 'lon': 77.1025},
        {'city': 'Bangalore', 'state': 'Karnataka', 'lat': 12.9716, 'lon': 77.5946},
        {'city': 'Chennai', 'state': 'Tamil Nadu', 'lat': 13.0827, 'lon': 80.2707},
        {'city': 'Hyderabad', 'state': 'Telangana', 'lat': 17.3850, 'lon': 78.4867},
        {'city': 'Pune', 'state': 'Maharashtra', 'lat': 18.5204, 'lon': 73.8567},
        {'city': 'Kolkata', 'state': 'West Bengal', 'lat': 22.5726, 'lon': 88.3639},
        {'city': 'Ahmedabad', 'state': 'Gujarat', 'lat': 23.0225, 'lon': 72.5714},
        {'city': 'Jaipur', 'state': 'Rajasthan', 'lat': 26.9124, 'lon': 75.7873},
        {'city': 'Lucknow', 'state': 'Uttar Pradesh', 'lat': 26.8467, 'lon': 80.9462},
        {'city': 'Kochi', 'state': 'Kerala', 'lat': 9.9312, 'lon': 76.2673},
        {'city': 'Chandigarh', 'state': 'Punjab', 'lat': 30.7333, 'lon': 76.7794},
        {'city': 'Bhubaneswar', 'state': 'Odisha', 'lat': 20.2961, 'lon': 85.8245},
        {'city': 'Guwahati', 'state': 'Assam', 'lat': 26.1445, 'lon': 91.7362},
        {'city': 'Thiruvananthapuram', 'state': 'Kerala', 'lat': 8.5241, 'lon': 76.9366}
    ]
    
    incident_types = [
        'Malware Attack Detected', 'Phishing Campaign Active', 'Data Breach Attempt',
        'DDoS Attack in Progress', 'Ransomware Activity', 'SQL Injection Attack',
        'Vulnerability Exploitation', 'Social Engineering Attack', 'Insider Threat',
        'APT Activity Detected'
    ]
    
    severities = ['critical', 'high', 'medium', 'low']
    sectors = ['Technology', 'Finance', 'Healthcare', 'Government', 'Education', 'Retail']
    
    incidents = []
    
    # Generate 20-25 incidents for map visualization
    num_incidents = random.randint(20, 25)
    
    for i in range(num_incidents):
        # Select random city
        city_data = random.choice(indian_cities)
        
        # Add small random offset to coordinates for variety (within ~5km)
        lat_offset = random.uniform(-0.05, 0.05)
        lon_offset = random.uniform(-0.05, 0.05)
        
        # Generate timestamp within last 7 days
        days_ago = random.randint(0, 7)
        hours_ago = random.randint(0, 23)
        timestamp = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago)
        
        incident_type = random.choice(incident_types)
        severity = random.choice(severities)
        sector = random.choice(sectors)
        
        incident = {
            'id': f'MAP-{2024000 + i}',
            'title': f'{incident_type} - {sector} Sector',
            'severity': severity,
            'sector': sector,
            'city': city_data['city'],
            'state': city_data['state'],
            'latitude': round(city_data['lat'] + lat_offset, 6),
            'longitude': round(city_data['lon'] + lon_offset, 6),
            'created_at': timestamp.isoformat()
        }
        incidents.append(incident)
    
    return incidents
