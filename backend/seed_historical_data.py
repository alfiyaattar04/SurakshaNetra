"""
Seed historical cyber incident data for training and demonstration
This creates realistic incidents from the past 6 months
"""
from app import app
from database import db
from models.incident import Incident
from models.platform import Platform
from datetime import datetime, timedelta
import random

# Historical incident templates based on real-world patterns
INCIDENT_TEMPLATES = [
    # Banking Sector
    {
        'title': 'Phishing Campaign Targets {city} Bank Customers',
        'description': 'A sophisticated phishing campaign targeting customers of major banks in {city}. Attackers sent fake SMS messages claiming urgent account verification needed.',
        'sector': 'Banking & Finance',
        'incident_type': 'phishing',
        'severities': ['high', 'medium'],
        'cities': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata']
    },
    {
        'title': 'ATM Malware Detected in {state}',
        'description': 'ATM skimming malware discovered in multiple ATMs across {state}. The malware captures card details and PIN numbers.',
        'sector': 'Banking & Finance',
        'incident_type': 'malware',
        'severities': ['critical', 'high'],
        'cities': ['Mumbai', 'Pune', 'Ahmedabad', 'Surat', 'Nagpur']
    },
    {
        'title': 'UPI Payment Fraud Ring Busted in {city}',
        'description': 'Cybercrime unit arrests gang involved in UPI payment fraud affecting thousands of users in {city} and surrounding areas.',
        'sector': 'Banking & Finance',
        'incident_type': 'fraud',
        'severities': ['high', 'medium'],
        'cities': ['Delhi', 'Noida', 'Gurgaon', 'Bangalore', 'Hyderabad']
    },
    
    # Healthcare
    {
        'title': 'Ransomware Attack on {city} Hospital',
        'description': 'Major hospital in {city} hit by ransomware attack, disrupting patient records and appointment systems. Hospital forced to operate on manual systems.',
        'sector': 'Healthcare',
        'incident_type': 'ransomware,malware',
        'severities': ['critical', 'high'],
        'cities': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad']
    },
    {
        'title': 'Patient Data Breach at {city} Medical Center',
        'description': 'Unauthorized access to patient database at medical center in {city} exposes personal and medical records of thousands of patients.',
        'sector': 'Healthcare',
        'incident_type': 'data_breach',
        'severities': ['high', 'critical'],
        'cities': ['Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow']
    },
    
    # Government
    {
        'title': 'DDoS Attack on {state} Government Portal',
        'description': 'Distributed Denial of Service attack targets {state} government e-services portal, causing service disruption for several hours.',
        'sector': 'Government',
        'incident_type': 'ddos',
        'severities': ['high', 'medium'],
        'cities': ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad']
    },
    {
        'title': 'Data Leak from {city} Municipal Corporation',
        'description': 'Misconfigured database exposes citizen data from {city} municipal corporation including property records and tax information.',
        'sector': 'Government',
        'incident_type': 'data_breach',
        'severities': ['high', 'critical'],
        'cities': ['Delhi', 'Mumbai', 'Kolkata', 'Bangalore', 'Chennai']
    },
    
    # IT & Technology
    {
        'title': 'Supply Chain Attack Affects {city} IT Companies',
        'description': 'Compromised software update affects multiple IT companies in {city}, potentially exposing client data and systems.',
        'sector': 'IT & Technology',
        'incident_type': 'supply_chain',
        'severities': ['critical', 'high'],
        'cities': ['Bangalore', 'Hyderabad', 'Pune', 'Chennai', 'Noida']
    },
    {
        'title': 'Zero-Day Vulnerability Exploited in {city}',
        'description': 'Previously unknown vulnerability in widely-used software exploited by attackers targeting companies in {city}.',
        'sector': 'IT & Technology',
        'incident_type': 'vulnerability,exploit',
        'severities': ['critical'],
        'cities': ['Bangalore', 'Hyderabad', 'Pune', 'Gurgaon', 'Mumbai']
    },
    
    # APT Attacks
    {
        'title': 'Sidewinder APT Targets {sector} in {city}',
        'description': 'Advanced Persistent Threat group Sidewinder observed conducting spear-phishing campaign against {sector} organizations in {city}.',
        'sector': 'Defense',
        'incident_type': 'apt,phishing',
        'severities': ['critical'],
        'apt_group': 'Sidewinder',
        'cities': ['Delhi', 'Bangalore', 'Hyderabad', 'Pune', 'Chennai']
    },
    {
        'title': 'Transparent Tribe Campaign Detected in {state}',
        'description': 'Transparent Tribe APT group launching targeted attacks against government and military personnel in {state}.',
        'sector': 'Government',
        'incident_type': 'apt',
        'severities': ['critical', 'high'],
        'apt_group': 'Transparent Tribe',
        'cities': ['Delhi', 'Chandigarh', 'Jammu', 'Srinagar', 'Amritsar']
    },
    
    # Energy & Infrastructure
    {
        'title': 'Malware Found in {city} Power Grid Systems',
        'description': 'Security audit discovers malware in SCADA systems controlling parts of {city} power distribution network.',
        'sector': 'Energy & Power',
        'incident_type': 'malware',
        'severities': ['critical'],
        'cities': ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata']
    },
    
    # Telecommunications
    {
        'title': 'SIM Swap Fraud Surge in {city}',
        'description': 'Significant increase in SIM swap fraud cases reported in {city}, leading to unauthorized access to bank accounts.',
        'sector': 'Telecommunications',
        'incident_type': 'fraud',
        'severities': ['high', 'medium'],
        'cities': ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai']
    },
]

# City coordinates mapping
CITY_COORDS = {
    'Delhi': {'state': 'Delhi', 'lat': 28.6139, 'lon': 77.2090},
    'Mumbai': {'state': 'Maharashtra', 'lat': 19.0760, 'lon': 72.8777},
    'Bangalore': {'state': 'Karnataka', 'lat': 12.9716, 'lon': 77.5946},
    'Hyderabad': {'state': 'Telangana', 'lat': 17.3850, 'lon': 78.4867},
    'Chennai': {'state': 'Tamil Nadu', 'lat': 13.0827, 'lon': 80.2707},
    'Kolkata': {'state': 'West Bengal', 'lat': 22.5726, 'lon': 88.3639},
    'Pune': {'state': 'Maharashtra', 'lat': 18.5204, 'lon': 73.8567},
    'Ahmedabad': {'state': 'Gujarat', 'lat': 23.0225, 'lon': 72.5714},
    'Jaipur': {'state': 'Rajasthan', 'lat': 26.9124, 'lon': 75.7873},
    'Surat': {'state': 'Gujarat', 'lat': 21.1702, 'lon': 72.8311},
    'Lucknow': {'state': 'Uttar Pradesh', 'lat': 26.8467, 'lon': 80.9462},
    'Nagpur': {'state': 'Maharashtra', 'lat': 21.1458, 'lon': 79.0882},
    'Noida': {'state': 'Uttar Pradesh', 'lat': 28.5355, 'lon': 77.3910},
    'Gurgaon': {'state': 'Haryana', 'lat': 28.4595, 'lon': 77.0266},
    'Chandigarh': {'state': 'Chandigarh', 'lat': 30.7333, 'lon': 76.7794},
    'Jammu': {'state': 'Jammu and Kashmir', 'lat': 32.7266, 'lon': 74.8570},
    'Srinagar': {'state': 'Jammu and Kashmir', 'lat': 34.0837, 'lon': 74.7973},
    'Amritsar': {'state': 'Punjab', 'lat': 31.6340, 'lon': 74.8723},
}

# Source platforms with their corresponding URL patterns
PLATFORM_SOURCES = {
    'CERT-In': {
        'name': 'CERT-In',
        'urls': [
            'https://cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES01&VLCODE=CIVN-2024-',
            'https://cert-in.org.in/s2cMainServlet?pageid=PUBADVISORY&VLCODE=CIAD-2024-',
            'https://cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES01&VLCODE=CIVN-2024-'
        ]
    },
    'The Hacker News': {
        'name': 'The Hacker News',
        'urls': [
            'https://thehackernews.com/2024/10/cybersecurity-incident-',
            'https://thehackernews.com/2024/09/data-breach-alert-',
            'https://thehackernews.com/2024/10/malware-campaign-'
        ]
    },
    'BleepingComputer': {
        'name': 'BleepingComputer',
        'urls': [
            'https://www.bleepingcomputer.com/news/security/ransomware-attack-',
            'https://www.bleepingcomputer.com/news/security/data-breach-',
            'https://www.bleepingcomputer.com/news/security/phishing-campaign-'
        ]
    },
    'SecurityWeek': {
        'name': 'SecurityWeek',
        'urls': [
            'https://www.securityweek.com/cyber-attack-targets-',
            'https://www.securityweek.com/data-breach-affects-',
            'https://www.securityweek.com/malware-discovered-'
        ]
    },
    'Cybersecurity News': {
        'name': 'Cybersecurity News',
        'urls': [
            'https://cybersecuritynews.com/incident-report-',
            'https://cybersecuritynews.com/security-breach-',
            'https://cybersecuritynews.com/threat-alert-'
        ]
    },
    'Security Monitor': {
        'name': 'Security Monitor',
        'urls': [
            'https://securitymonitor.in/incident/',
            'https://securitymonitor.in/breach-report/',
            'https://securitymonitor.in/threat-analysis/'
        ]
    }
}

def generate_historical_incidents(months=6, incidents_per_week=10):
    """Generate historical incidents for the past N months"""
    incidents = []
    end_date = datetime.utcnow()
    start_date = end_date - timedelta(days=months * 30)
    
    current_date = start_date
    incident_id = 1
    
    while current_date < end_date:
        # Generate incidents for this week
        for _ in range(incidents_per_week):
            template = random.choice(INCIDENT_TEMPLATES)
            
            # Select city
            if 'cities' in template:
                city = random.choice(template['cities'])
            else:
                city = random.choice(list(CITY_COORDS.keys()))
            
            coords = CITY_COORDS[city]
            state = coords['state']
            
            # Generate incident
            title = template['title'].format(
                city=city,
                state=state,
                sector=template.get('sector', 'General')
            )
            description = template['description'].format(
                city=city,
                state=state,
                sector=template.get('sector', 'General')
            )
            
            severity = random.choice(template['severities'])
            
            # Random time within the week
            days_offset = random.uniform(0, 7)
            incident_date = current_date + timedelta(days=days_offset)
            
            # Determine if still active (recent incidents more likely to be active)
            days_old = (end_date - incident_date).days
            is_active = days_old < 7 and random.random() > 0.3
            
            # Generate realistic source URL and platform
            platform_key = random.choice(list(PLATFORM_SOURCES.keys()))
            platform_data = PLATFORM_SOURCES[platform_key]
            source_platform = platform_data['name']
            
            # Generate realistic source URL
            base_url = random.choice(platform_data['urls'])
            if platform_key == 'CERT-In':
                source_url = f"{base_url}{random.randint(1000, 9999)}"
            else:
                # Create URL-friendly slug from title
                url_slug = title.lower().replace(' ', '-').replace(',', '').replace('(', '').replace(')', '')[:50]
                source_url = f"{base_url}{url_slug}-{random.randint(100, 999)}"
            
            incident = {
                'title': title,
                'description': description,
                'source_url': source_url,
                'source_platform': source_platform,
                'incident_type': template['incident_type'],
                'severity': severity,
                'sector': template['sector'],
                'apt_group': template.get('apt_group'),
                'city': city,
                'state': state,
                'country': 'India',
                'latitude': coords['lat'],
                'longitude': coords['lon'],
                'is_india_related': True,
                'confidence_score': random.uniform(0.75, 0.99),
                'is_verified': random.random() > 0.3,
                'status': 'resolved' if not is_active else random.choice(['new', 'investigating', 'new']),
                'is_active': is_active,
                'created_at': incident_date,
                'updated_at': incident_date + timedelta(hours=random.randint(1, 48)),
                'discovered_date': incident_date,
                'published_date': incident_date,
                'update_count': random.randint(0, 5)
            }
            
            incidents.append(incident)
            incident_id += 1
        
        # Move to next week
        current_date += timedelta(days=7)
    
    return incidents

def seed_database():
    """Seed the database with historical data"""
    with app.app_context():
        print("Starting database seeding...")
        
        # Check if data already exists
        existing_count = Incident.query.count()
        if existing_count > 50:
            print(f"Database already has {existing_count} incidents.")
            response = input("Do you want to add more historical data? (yes/no): ")
            if response.lower() != 'yes':
                print("Seeding cancelled.")
                return
        
        # Generate incidents for past 6 months
        print("Generating historical incidents (past 6 months)...")
        incidents_data = generate_historical_incidents(months=6, incidents_per_week=12)
        
        print(f"Saving {len(incidents_data)} incidents to database...")
        
        saved_count = 0
        for incident_data in incidents_data:
            try:
                incident = Incident(**incident_data)
                db.session.add(incident)
                saved_count += 1
                
                if saved_count % 50 == 0:
                    db.session.commit()
                    print(f"   Saved {saved_count}/{len(incidents_data)} incidents...")
            except Exception as e:
                print(f"   Error saving incident: {str(e)}")
                db.session.rollback()
        
        # Final commit
        db.session.commit()
        
        print(f"\nSuccessfully seeded {saved_count} historical incidents!")
        print("\nDatabase Statistics:")
        print(f"   Total Incidents: {Incident.query.count()}")
        print(f"   Active Incidents: {Incident.query.filter_by(is_active=True).count()}")
        print(f"   Critical Incidents: {Incident.query.filter_by(severity='critical').count()}")
        print(f"   Verified Incidents: {Incident.query.filter_by(is_verified=True).count()}")
        
        # Stats by sector
        print("\nBy Sector:")
        sectors = db.session.query(
            Incident.sector,
            db.func.count(Incident.id)
        ).group_by(Incident.sector).all()
        for sector, count in sectors:
            print(f"   {sector}: {count}")
        
        # Stats by city
        print("\nTop Cities:")
        cities = db.session.query(
            Incident.city,
            db.func.count(Incident.id)
        ).group_by(Incident.city).order_by(db.func.count(Incident.id).desc()).limit(10).all()
        for city, count in cities:
            print(f"   {city}: {count}")
        
        print("\nDatabase seeding complete!")
        print("You can now use this data to:")
        print("   - Train ML models")
        print("   - Test analytics features")
        print("   - Demonstrate the dashboard")
        print("   - View historical trends")

if __name__ == '__main__':
    seed_database()
