"""
Seed Dark Web Threat Data
This script populates the database with sample dark web threat intelligence data
"""

from app import app
from database import db
from models.darkweb_threat import DarkWebThreat
from datetime import datetime, timedelta
import json
import random

def seed_darkweb_threats():
    """Seed the database with sample dark web threat data"""
    
    with app.app_context():
        # Create tables if they don't exist
        db.create_all()
        
        # Clear existing dark web threats (optional - comment out to keep existing data)
        # DarkWebThreat.query.delete()
        
        print("🕵️ Seeding dark web threat data...")
        
        # Sample threat data
        threats_data = [
            {
                'title': 'Indian Banking Sector Credentials Found on Dark Web Forum',
                'description': 'Approximately 50,000 banking credentials allegedly from Indian banks discovered on a popular dark web marketplace. The data includes usernames, passwords, and account details.',
                'source_type': 'marketplace',
                'source_name': 'Genesis Market (monitored)',
                'clearnet_reference': 'https://intel-feed.example.com/report/12345',
                'threat_category': 'credential_dump',
                'severity': 'critical',
                'threat_type': 'targeted_attack',
                'target_sector': 'Banking',
                'target_organization': 'Multiple Indian Banks',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Unknown APT', 'Cybercrime Group']),
                'indicators_of_compromise': json.dumps(['185.220.101.x', 'darkmarket.onion']),
                'leaked_data_type': 'credentials, financial_data',
                'affected_records_count': 50000,
                'risk_score': 9.2,
                'credibility_score': 8.5,
                'urgency_level': 'immediate',
                'status': 'new',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(hours=2),
                'posted_date': datetime.utcnow() - timedelta(hours=3),
                'tags': json.dumps(['banking', 'credentials', 'india', 'high-priority']),
                'monitoring_priority': 'critical',
                'auto_alert': True
            },
            {
                'title': 'Healthcare Database Leak - Indian Hospital Chain',
                'description': 'Patient records and medical data from a major Indian hospital chain reportedly being sold on dark web forums. Includes PII and medical histories.',
                'source_type': 'forum',
                'source_name': 'RaidForums Mirror',
                'clearnet_reference': 'https://breach-monitor.example.com/alert/67890',
                'threat_category': 'data_leak',
                'severity': 'high',
                'threat_type': 'intelligence',
                'target_sector': 'Healthcare',
                'target_organization': 'Major Hospital Chain',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Data Broker']),
                'indicators_of_compromise': json.dumps(['medleak.onion', '192.168.x.x']),
                'leaked_data_type': 'PII, medical_records',
                'affected_records_count': 120000,
                'risk_score': 8.7,
                'credibility_score': 7.8,
                'urgency_level': 'high',
                'status': 'investigating',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(hours=6),
                'posted_date': datetime.utcnow() - timedelta(hours=8),
                'tags': json.dumps(['healthcare', 'pii', 'india', 'data_leak']),
                'monitoring_priority': 'high',
                'auto_alert': True
            },
            {
                'title': 'LockBit Ransomware Threatens Indian Government Agency',
                'description': 'LockBit ransomware group claims to have encrypted systems of an Indian government agency and threatens to leak sensitive documents.',
                'source_type': 'leak_site',
                'source_name': 'LockBit Leak Site (monitored)',
                'clearnet_reference': 'https://ransomwatch.telemetry.ltd/posts/lockbit-india-gov',
                'threat_category': 'ransomware',
                'severity': 'critical',
                'threat_type': 'targeted_attack',
                'target_sector': 'Government',
                'target_organization': 'Government Agency',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['LockBit', 'Ransomware Group']),
                'indicators_of_compromise': json.dumps(['lockbit3.onion', 'ransom-payment.btc']),
                'leaked_data_type': 'government_documents, classified_data',
                'risk_score': 9.5,
                'credibility_score': 9.0,
                'urgency_level': 'immediate',
                'status': 'new',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(hours=12),
                'posted_date': datetime.utcnow() - timedelta(hours=14),
                'tags': json.dumps(['ransomware', 'government', 'india', 'lockbit', 'critical']),
                'monitoring_priority': 'critical',
                'auto_alert': True
            },
            {
                'title': 'Indian E-commerce Platform Source Code Leaked',
                'description': 'Source code and API keys from a popular Indian e-commerce platform found on paste sites. May enable further attacks.',
                'source_type': 'paste',
                'source_name': 'Dark Web Paste Sites',
                'clearnet_reference': 'https://pastebin-monitor.example.com/leak/abc123',
                'threat_category': 'source_code_leak',
                'severity': 'high',
                'threat_type': 'intelligence',
                'target_sector': 'E-commerce',
                'target_organization': 'E-commerce Platform',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Unknown']),
                'indicators_of_compromise': json.dumps(['paste.onion/xyz', 'api-key-exposed']),
                'leaked_data_type': 'source_code, API_keys',
                'risk_score': 8.0,
                'credibility_score': 8.2,
                'urgency_level': 'high',
                'status': 'investigating',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=1),
                'posted_date': datetime.utcnow() - timedelta(days=1, hours=2),
                'tags': json.dumps(['source_code', 'e-commerce', 'india', 'api_leak']),
                'monitoring_priority': 'high',
                'auto_alert': False
            },
            {
                'title': 'Cryptocurrency Exchange User Data for Sale',
                'description': 'Database dump from Indian cryptocurrency exchange being advertised. Contains KYC documents and wallet addresses.',
                'source_type': 'marketplace',
                'source_name': 'Dark Web Marketplace',
                'clearnet_reference': 'https://crypto-breach-db.example.com/report/456',
                'threat_category': 'data_leak',
                'severity': 'high',
                'threat_type': 'general_threat',
                'target_sector': 'Financial Services',
                'target_organization': 'Crypto Exchange',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Cybercrime Vendor']),
                'indicators_of_compromise': json.dumps(['cryptomarket.onion', 'btc-wallet-xyz']),
                'leaked_data_type': 'KYC_documents, financial_data',
                'affected_records_count': 75000,
                'risk_score': 8.5,
                'credibility_score': 7.5,
                'urgency_level': 'high',
                'status': 'new',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=2),
                'posted_date': datetime.utcnow() - timedelta(days=2, hours=3),
                'tags': json.dumps(['cryptocurrency', 'kyc', 'india', 'financial']),
                'monitoring_priority': 'high',
                'auto_alert': True
            },
            {
                'title': 'APT Group Selling Access to Indian Telecom Infrastructure',
                'description': 'Advanced persistent threat group advertising initial access to Indian telecom provider networks on dark web forums.',
                'source_type': 'forum',
                'source_name': 'XSS Forum (monitored)',
                'clearnet_reference': 'https://apt-tracker.example.com/threat/789',
                'threat_category': 'initial_access',
                'severity': 'critical',
                'threat_type': 'targeted_attack',
                'target_sector': 'Telecommunications',
                'target_organization': 'Telecom Provider',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['APT41', 'Unknown APT']),
                'indicators_of_compromise': json.dumps(['xss-forum.onion', '103.x.x.x']),
                'leaked_data_type': 'network_access, credentials',
                'risk_score': 9.0,
                'credibility_score': 8.0,
                'urgency_level': 'immediate',
                'status': 'investigating',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(hours=18),
                'posted_date': datetime.utcnow() - timedelta(hours=20),
                'tags': json.dumps(['apt', 'telecom', 'india', 'initial_access', 'critical']),
                'monitoring_priority': 'critical',
                'auto_alert': True
            },
            {
                'title': 'Educational Institution Student Database Compromised',
                'description': 'Student records from multiple Indian universities found on dark web. Includes personal information and academic records.',
                'source_type': 'forum',
                'source_name': 'Breach Forums',
                'clearnet_reference': 'https://edu-breach-monitor.example.com/alert/321',
                'threat_category': 'data_leak',
                'severity': 'medium',
                'threat_type': 'general_threat',
                'target_sector': 'Education',
                'target_organization': 'Multiple Universities',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Data Seller']),
                'indicators_of_compromise': json.dumps(['breach-forum.onion']),
                'leaked_data_type': 'PII, academic_records',
                'affected_records_count': 200000,
                'risk_score': 6.5,
                'credibility_score': 7.0,
                'urgency_level': 'medium',
                'status': 'new',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=3),
                'posted_date': datetime.utcnow() - timedelta(days=3, hours=5),
                'tags': json.dumps(['education', 'pii', 'india', 'student_data']),
                'monitoring_priority': 'medium',
                'auto_alert': False
            },
            {
                'title': 'Malware-as-a-Service Targeting Indian Organizations',
                'description': 'New MaaS platform specifically designed to target Indian businesses. Includes custom malware and exploit kits.',
                'source_type': 'marketplace',
                'source_name': 'Dark Web MaaS Platform',
                'clearnet_reference': 'https://malware-intel.example.com/maas/654',
                'threat_category': 'malware',
                'severity': 'high',
                'threat_type': 'targeted_attack',
                'target_sector': 'Multiple',
                'target_organization': 'Indian Businesses',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Malware Developer', 'MaaS Provider']),
                'indicators_of_compromise': json.dumps(['maas-platform.onion', 'malware-hash-abc123']),
                'leaked_data_type': 'malware_tools, exploit_kits',
                'risk_score': 8.3,
                'credibility_score': 8.5,
                'urgency_level': 'high',
                'status': 'investigating',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=1),
                'posted_date': datetime.utcnow() - timedelta(days=1, hours=6),
                'tags': json.dumps(['malware', 'maas', 'india', 'exploit']),
                'monitoring_priority': 'high',
                'auto_alert': True
            }
        ]
        
        # Add threats to database
        added_count = 0
        for threat_data in threats_data:
            # Check if threat already exists
            existing = DarkWebThreat.query.filter_by(title=threat_data['title']).first()
            if not existing:
                threat = DarkWebThreat(**threat_data)
                db.session.add(threat)
                added_count += 1
        
        db.session.commit()
        
        print(f"✅ Successfully added {added_count} dark web threats to the database")
        print(f"📊 Total dark web threats in database: {DarkWebThreat.query.count()}")
        
        # Display summary
        print("\n📈 Dark Web Threat Summary:")
        print(f"   Critical: {DarkWebThreat.query.filter_by(severity='critical').count()}")
        print(f"   High: {DarkWebThreat.query.filter_by(severity='high').count()}")
        print(f"   Medium: {DarkWebThreat.query.filter_by(severity='medium').count()}")
        print(f"   Low: {DarkWebThreat.query.filter_by(severity='low').count()}")
        print(f"\n   Active: {DarkWebThreat.query.filter_by(is_active=True).count()}")
        print(f"   Verified: {DarkWebThreat.query.filter_by(is_verified=True).count()}")

if __name__ == '__main__':
    seed_darkweb_threats()
