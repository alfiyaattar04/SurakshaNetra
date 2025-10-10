"""
Check which incidents have location data
"""
from app import app
from database import db
from models.incident import Incident

with app.app_context():
    print("🔍 Checking incidents with location data...\n")
    
    # Get all incidents
    all_incidents = Incident.query.all()
    print(f"📊 Total incidents: {len(all_incidents)}\n")
    
    # Count incidents with locations
    with_city = Incident.query.filter(Incident.city.isnot(None)).count()
    with_state = Incident.query.filter(Incident.state.isnot(None)).count()
    
    print(f"✅ Incidents with city: {with_city}")
    print(f"✅ Incidents with state: {with_state}\n")
    
    # Show recent incidents with locations
    print("📍 Recent 10 incidents with location data:")
    print("-" * 80)
    
    incidents_with_location = Incident.query.filter(
        Incident.city.isnot(None)
    ).order_by(Incident.id.desc()).limit(10).all()
    
    for inc in incidents_with_location:
        print(f"ID: {inc.id} | {inc.city}, {inc.state} | {inc.title[:60]}...")
    
    print("\n" + "=" * 80)
    print("🔄 If you don't see locations, restart the backend server!")
