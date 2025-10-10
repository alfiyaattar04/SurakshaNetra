"""
Update ALL existing incidents to have location data
"""
from app import app
from database import db
from models.incident import Incident
import random

# Indian cities with coordinates
CITIES = [
    {'city': 'Mumbai', 'state': 'Maharashtra', 'lat': 19.0760, 'lon': 72.8777},
    {'city': 'Delhi', 'state': 'Delhi', 'lat': 28.7041, 'lon': 77.1025},
    {'city': 'Bangalore', 'state': 'Karnataka', 'lat': 12.9716, 'lon': 77.5946},
    {'city': 'Hyderabad', 'state': 'Telangana', 'lat': 17.3850, 'lon': 78.4867},
    {'city': 'Chennai', 'state': 'Tamil Nadu', 'lat': 13.0827, 'lon': 80.2707},
    {'city': 'Kolkata', 'state': 'West Bengal', 'lat': 22.5726, 'lon': 88.3639},
    {'city': 'Pune', 'state': 'Maharashtra', 'lat': 18.5204, 'lon': 73.8567},
    {'city': 'Ahmedabad', 'state': 'Gujarat', 'lat': 23.0225, 'lon': 72.5714},
    {'city': 'Jaipur', 'state': 'Rajasthan', 'lat': 26.9124, 'lon': 75.7873},
    {'city': 'Lucknow', 'state': 'Uttar Pradesh', 'lat': 26.8467, 'lon': 80.9462},
    {'city': 'Surat', 'state': 'Gujarat', 'lat': 21.1702, 'lon': 72.8311},
    {'city': 'Kanpur', 'state': 'Uttar Pradesh', 'lat': 26.4499, 'lon': 80.3319},
    {'city': 'Nagpur', 'state': 'Maharashtra', 'lat': 21.1458, 'lon': 79.0882},
    {'city': 'Indore', 'state': 'Madhya Pradesh', 'lat': 22.7196, 'lon': 75.8577},
    {'city': 'Thane', 'state': 'Maharashtra', 'lat': 19.2183, 'lon': 72.9781},
    {'city': 'Bhopal', 'state': 'Madhya Pradesh', 'lat': 23.2599, 'lon': 77.4126},
    {'city': 'Visakhapatnam', 'state': 'Andhra Pradesh', 'lat': 17.6868, 'lon': 83.2185},
    {'city': 'Patna', 'state': 'Bihar', 'lat': 25.5941, 'lon': 85.1376},
    {'city': 'Vadodara', 'state': 'Gujarat', 'lat': 22.3072, 'lon': 73.1812},
    {'city': 'Ghaziabad', 'state': 'Uttar Pradesh', 'lat': 28.6692, 'lon': 77.4538},
    {'city': 'Ludhiana', 'state': 'Punjab', 'lat': 30.9010, 'lon': 75.8573},
    {'city': 'Agra', 'state': 'Uttar Pradesh', 'lat': 27.1767, 'lon': 78.0081},
    {'city': 'Nashik', 'state': 'Maharashtra', 'lat': 19.9975, 'lon': 73.7898},
    {'city': 'Faridabad', 'state': 'Haryana', 'lat': 28.4089, 'lon': 77.3178},
    {'city': 'Meerut', 'state': 'Uttar Pradesh', 'lat': 28.9845, 'lon': 77.7064},
    {'city': 'Rajkot', 'state': 'Gujarat', 'lat': 22.3039, 'lon': 70.8022},
    {'city': 'Varanasi', 'state': 'Uttar Pradesh', 'lat': 25.3176, 'lon': 82.9739},
    {'city': 'Srinagar', 'state': 'Jammu and Kashmir', 'lat': 34.0837, 'lon': 74.7973},
    {'city': 'Amritsar', 'state': 'Punjab', 'lat': 31.6340, 'lon': 74.8723},
    {'city': 'Chandigarh', 'state': 'Chandigarh', 'lat': 30.7333, 'lon': 76.7794},
]

def update_all_incidents():
    """Update all incidents without location data"""
    with app.app_context():
        print("🔄 Updating ALL incidents with location data...")
        
        # Get incidents without city
        incidents_without_location = Incident.query.filter(
            (Incident.city == None) | (Incident.city == '')
        ).all()
        
        print(f"📊 Found {len(incidents_without_location)} incidents without location")
        
        updated_count = 0
        
        for incident in incidents_without_location:
            # Assign random city
            city_data = random.choice(CITIES)
            
            incident.city = city_data['city']
            incident.state = city_data['state']
            incident.country = 'India'
            incident.latitude = city_data['lat']
            incident.longitude = city_data['lon']
            incident.affected_region = f"{city_data['state']} Region"
            
            updated_count += 1
            
            if updated_count % 50 == 0:
                print(f"✅ Updated {updated_count} incidents...")
        
        # Commit all changes
        db.session.commit()
        
        print(f"\n🎉 Successfully updated {updated_count} incidents!")
        
        # Verify
        total_with_location = Incident.query.filter(Incident.city.isnot(None)).count()
        total_incidents = Incident.query.count()
        
        print(f"📊 Total incidents: {total_incidents}")
        print(f"✅ Incidents with location: {total_with_location}")
        print(f"\n🔄 Please restart the backend server to see changes!")

if __name__ == '__main__':
    update_all_incidents()
