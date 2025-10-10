"""
Quick script to add location data to existing incidents or create new ones with locations
"""
from app import app
from database import db
from models.incident import Incident
from datetime import datetime, timedelta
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
]

SAMPLE_INCIDENTS = [
    {
        'title': 'Ransomware Attack on Mumbai Healthcare Provider',
        'description': 'A major healthcare provider in Mumbai was hit by a ransomware attack, encrypting patient records and disrupting hospital operations. The attack appears to be linked to international cybercrime groups.',
        'sector': 'Healthcare',
        'incident_type': 'ransomware',
        'severity': 'critical',
        'apt_group': 'Conti',
    },
    {
        'title': 'Phishing Campaign Targets Delhi Banking Customers',
        'description': 'A sophisticated phishing campaign targeting customers of major banks in Delhi. Attackers sent fake SMS messages claiming urgent account verification needed, leading to credential theft.',
        'sector': 'Banking & Finance',
        'incident_type': 'phishing',
        'severity': 'high',
    },
    {
        'title': 'Data Breach at Bangalore IT Company',
        'description': 'A major IT services company in Bangalore reported unauthorized access to client databases. The breach potentially exposed sensitive information of thousands of customers.',
        'sector': 'IT & Technology',
        'incident_type': 'data_breach',
        'severity': 'high',
    },
    {
        'title': 'DDoS Attack on Hyderabad Government Portal',
        'description': 'The Telangana state government e-services portal faced a massive DDoS attack, causing service disruption for several hours. The attack originated from multiple international sources.',
        'sector': 'Government',
        'incident_type': 'ddos',
        'severity': 'medium',
    },
    {
        'title': 'Malware Infection in Chennai Manufacturing Unit',
        'description': 'A manufacturing facility in Chennai detected malware in their industrial control systems. The malware was designed to disrupt production processes and steal intellectual property.',
        'sector': 'Manufacturing',
        'incident_type': 'malware',
        'severity': 'high',
    },
    {
        'title': 'APT Attack on Kolkata Defense Contractor',
        'description': 'Sidewinder APT group targeted a defense contractor in Kolkata using spear-phishing emails. The attack aimed to steal sensitive defense-related information.',
        'sector': 'Defense',
        'incident_type': 'apt',
        'severity': 'critical',
        'apt_group': 'Sidewinder',
    },
    {
        'title': 'Supply Chain Attack Affects Pune IT Companies',
        'description': 'A compromised software update affected multiple IT companies in Pune, potentially exposing client data and systems. The attack exploited trust in legitimate software vendors.',
        'sector': 'IT & Technology',
        'incident_type': 'supply_chain',
        'severity': 'critical',
    },
    {
        'title': 'ATM Skimming Malware Found in Ahmedabad',
        'description': 'ATM skimming malware discovered in multiple ATMs across Ahmedabad. The malware captures card details and PIN numbers, affecting hundreds of customers.',
        'sector': 'Banking & Finance',
        'incident_type': 'malware',
        'severity': 'high',
    },
    {
        'title': 'Credential Stuffing Attack on Jaipur E-commerce Platform',
        'description': 'An e-commerce platform based in Jaipur faced a credential stuffing attack using stolen credentials from previous breaches. Thousands of user accounts were compromised.',
        'sector': 'E-commerce',
        'incident_type': 'credential_stuffing',
        'severity': 'medium',
    },
    {
        'title': 'Ransomware Hits Lucknow Educational Institution',
        'description': 'A major university in Lucknow was targeted by ransomware, encrypting student records and research data. The attackers demanded payment in cryptocurrency.',
        'sector': 'Education',
        'incident_type': 'ransomware',
        'severity': 'high',
    },
]

def add_incidents_with_locations():
    """Add sample incidents with location data"""
    with app.app_context():
        print("🌱 Adding incidents with location data...")
        
        # Check existing incidents
        existing_count = Incident.query.count()
        print(f"📊 Current incidents in database: {existing_count}")
        
        added_count = 0
        
        for i, incident_data in enumerate(SAMPLE_INCIDENTS):
            # Assign a city
            city_data = CITIES[i % len(CITIES)]
            
            # Create incident
            incident = Incident(
                title=incident_data['title'],
                description=incident_data['description'],
                source_url=f'https://cert-in.org.in/incident/{1000 + i}',
                source_platform='CERT-In',
                incident_type=incident_data['incident_type'],
                severity=incident_data['severity'],
                sector=incident_data['sector'],
                apt_group=incident_data.get('apt_group'),
                city=city_data['city'],
                state=city_data['state'],
                country='India',
                latitude=city_data['lat'],
                longitude=city_data['lon'],
                affected_region=f"{city_data['state']} Region",
                is_india_related=True,
                confidence_score=random.uniform(0.85, 0.98),
                is_verified=True,
                status='investigating',
                is_active=True,
                created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
                discovered_date=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
                published_date=datetime.utcnow() - timedelta(days=random.randint(0, 30)),
            )
            
            db.session.add(incident)
            added_count += 1
            print(f"✅ Added: {incident.title} - {city_data['city']}, {city_data['state']}")
        
        # Commit all changes
        db.session.commit()
        
        print(f"\n🎉 Successfully added {added_count} incidents with location data!")
        print(f"📊 Total incidents in database: {Incident.query.count()}")

if __name__ == '__main__':
    add_incidents_with_locations()
