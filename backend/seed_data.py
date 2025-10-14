"""
Simple data seeding for SurakshaNetra
"""
from app import app
from database import db
from models.incident import Incident
from datetime import datetime, timedelta
import random

def create_sample_incidents():
    """Create sample incidents for demonstration"""
    sample_incidents = [
        {
            'title': 'Phishing Campaign Targets Mumbai Bank Customers',
            'description': 'A sophisticated phishing campaign targeting customers of major banks in Mumbai. Attackers sent fake SMS messages claiming urgent account verification needed.',
            'sector': 'Banking & Finance',
            'incident_type': 'phishing',
            'severity': 'high',
            'city': 'Mumbai',
            'state': 'Maharashtra',
            'country': 'India',
            'is_india_related': True,
            'source_platform': 'CERT-In',
            'is_verified': True,
            'is_active': False,
            'confidence_score': 0.95
        },
        {
            'title': 'Ransomware Attack on Delhi Hospital',
            'description': 'Major hospital in Delhi hit by ransomware attack, disrupting patient records and appointment systems.',
            'sector': 'Healthcare',
            'incident_type': 'ransomware',
            'severity': 'critical',
            'city': 'Delhi',
            'state': 'Delhi',
            'country': 'India',
            'is_india_related': True,
            'source_platform': 'The Hacker News',
            'is_verified': True,
            'is_active': True,
            'confidence_score': 0.98
        },
        {
            'title': 'DDoS Attack on Bangalore Government Portal',
            'description': 'Distributed Denial of Service attack targets Karnataka government e-services portal, causing service disruption.',
            'sector': 'Government',
            'incident_type': 'ddos',
            'severity': 'medium',
            'city': 'Bangalore',
            'state': 'Karnataka',
            'country': 'India',
            'is_india_related': True,
            'source_platform': 'SecurityWeek',
            'is_verified': True,
            'is_active': False,
            'confidence_score': 0.87
        },
        {
            'title': 'Supply Chain Attack Affects Chennai IT Companies',
            'description': 'Compromised software update affects multiple IT companies in Chennai, potentially exposing client data.',
            'sector': 'IT & Technology',
            'incident_type': 'supply_chain',
            'severity': 'high',
            'city': 'Chennai',
            'state': 'Tamil Nadu',
            'country': 'India',
            'is_india_related': True,
            'source_platform': 'BleepingComputer',
            'is_verified': True,
            'is_active': True,
            'confidence_score': 0.92
        },
        {
            'title': 'SIM Swap Fraud Surge in Hyderabad',
            'description': 'Significant increase in SIM swap fraud cases reported in Hyderabad, leading to unauthorized access to bank accounts.',
            'sector': 'Telecommunications',
            'incident_type': 'fraud',
            'severity': 'medium',
            'city': 'Hyderabad',
            'state': 'Telangana',
            'country': 'India',
            'is_india_related': True,
            'source_platform': 'Cybersecurity News',
            'is_verified': True,
            'is_active': False,
            'confidence_score': 0.89
        }
    ]
    
    return sample_incidents

def seed_database():
    """Seed the database with sample data"""
    with app.app_context():
        print("Initializing SurakshaNetra database...")
        
        # Check if data already exists
        existing_count = Incident.query.count()
        if existing_count > 0:
            print(f"Database already contains {existing_count} incidents.")
            return
        
        print("Creating sample incidents...")
        incidents_data = create_sample_incidents()
        
        for incident_data in incidents_data:
            # Set timestamps
            created_time = datetime.utcnow() - timedelta(days=random.randint(1, 30))
            incident_data.update({
                'created_at': created_time,
                'updated_at': created_time,
                'discovered_date': created_time,
                'published_date': created_time
            })
            
            incident = Incident(**incident_data)
            db.session.add(incident)
        
        db.session.commit()
        
        final_count = Incident.query.count()
        print(f"Successfully created {final_count} sample incidents!")
        print("SurakshaNetra database is ready!")

if __name__ == '__main__':
    seed_database()
