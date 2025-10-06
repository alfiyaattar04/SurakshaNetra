"""
Dark Web Monitoring Demo Script
This script demonstrates the dark web monitoring feature by:
1. Creating database tables
2. Loading historical/previous records
3. Running a monitoring cycle to fetch current data
4. Displaying the results
"""

from app import app, db
from models.darkweb_threat import DarkWebThreat
from scrapers.darkweb_monitor import get_monitor
from datetime import datetime, timedelta
import json

def print_banner(text):
    """Print a formatted banner"""
    print("\n" + "="*80)
    print(f"  {text}")
    print("="*80 + "\n")

def setup_database():
    """Create database tables"""
    print_banner("🗄️ Setting Up Database")
    
    with app.app_context():
        db.create_all()
        print("✅ Database tables created/verified")

def load_previous_records():
    """Load historical/previous threat records"""
    print_banner("📚 Loading Previous Records (Historical Data)")
    
    with app.app_context():
        # Check existing count
        existing_count = DarkWebThreat.query.count()
        print(f"Current threats in database: {existing_count}")
        
        # Historical threats (older data - 7-30 days ago)
        historical_threats = [
            {
                'title': '[HISTORICAL] Indian Bank Customer Database - 2M Records',
                'description': 'Historical breach discovered from 3 weeks ago. Database containing 2 million Indian bank customer records including account numbers, phone numbers, and email addresses found on dark web marketplace.',
                'source_type': 'marketplace',
                'source_name': 'Dark Market Archive',
                'clearnet_reference': 'https://breach-archive.example.com/india-bank-2024',
                'threat_category': 'data_leak',
                'severity': 'critical',
                'threat_type': 'targeted_attack',
                'target_sector': 'Banking',
                'target_organization': 'Multiple Indian Banks',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Unknown Cybercrime Group']),
                'indicators_of_compromise': json.dumps(['darkmarket.onion', '185.220.x.x']),
                'leaked_data_type': 'account_numbers, PII, contact_info',
                'affected_records_count': 2000000,
                'risk_score': 9.5,
                'credibility_score': 8.8,
                'urgency_level': 'immediate',
                'status': 'investigating',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=21),
                'posted_date': datetime.utcnow() - timedelta(days=22),
                'tags': json.dumps(['banking', 'historical', 'india', 'critical']),
                'monitoring_priority': 'critical',
                'auto_alert': True,
                'analyst_notes': 'Historical breach - investigation ongoing. Multiple banks affected.'
            },
            {
                'title': '[HISTORICAL] Aadhaar Data Leak Claim - 500K Records',
                'description': 'Seller claims to have Aadhaar database with 500,000 records from 2 weeks ago. Verification in progress.',
                'source_type': 'forum',
                'source_name': 'Breach Forums Archive',
                'clearnet_reference': 'https://osint-tracker.example.com/aadhaar-claim',
                'threat_category': 'data_leak',
                'severity': 'critical',
                'threat_type': 'intelligence',
                'target_sector': 'Government',
                'target_organization': 'UIDAI',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Data Broker']),
                'indicators_of_compromise': json.dumps(['breach-forum.onion']),
                'leaked_data_type': 'PII, biometric_data',
                'affected_records_count': 500000,
                'risk_score': 9.8,
                'credibility_score': 7.2,
                'urgency_level': 'immediate',
                'status': 'investigating',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=14),
                'posted_date': datetime.utcnow() - timedelta(days=15),
                'tags': json.dumps(['aadhaar', 'government', 'historical', 'pii']),
                'monitoring_priority': 'critical',
                'auto_alert': True,
                'analyst_notes': 'Claim under verification. High priority due to Aadhaar sensitivity.'
            },
            {
                'title': '[HISTORICAL] Indian E-commerce Platform API Keys Exposed',
                'description': 'API keys and database credentials from major Indian e-commerce platform found on paste site 10 days ago.',
                'source_type': 'paste',
                'source_name': 'Pastebin Mirror',
                'clearnet_reference': 'https://paste-monitor.example.com/ecom-leak',
                'threat_category': 'source_code_leak',
                'severity': 'high',
                'threat_type': 'general_threat',
                'target_sector': 'E-commerce',
                'target_organization': 'Major E-commerce Platform',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Unknown']),
                'indicators_of_compromise': json.dumps(['paste.onion/xyz123', 'api-keys-exposed']),
                'leaked_data_type': 'API_keys, database_credentials',
                'risk_score': 8.5,
                'credibility_score': 8.9,
                'urgency_level': 'high',
                'status': 'mitigated',
                'is_verified': True,
                'is_active': False,
                'discovered_date': datetime.utcnow() - timedelta(days=10),
                'posted_date': datetime.utcnow() - timedelta(days=11),
                'tags': json.dumps(['api_leak', 'e-commerce', 'historical', 'mitigated']),
                'monitoring_priority': 'medium',
                'auto_alert': False,
                'analyst_notes': 'Keys rotated. Incident resolved. Monitoring for reuse.'
            },
            {
                'title': '[HISTORICAL] Conti Ransomware Targets Indian Manufacturing',
                'description': 'Conti ransomware group posted data from Indian manufacturing company 1 week ago.',
                'source_type': 'leak_site',
                'source_name': 'Conti Leak Site (monitored)',
                'clearnet_reference': 'https://ransomwatch.telemetry.ltd/posts/conti-india',
                'threat_category': 'ransomware',
                'severity': 'critical',
                'threat_type': 'targeted_attack',
                'target_sector': 'Manufacturing',
                'target_organization': 'Indian Manufacturing Corp',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Conti', 'Ransomware Group']),
                'indicators_of_compromise': json.dumps(['conti.onion', 'ransom-btc-addr']),
                'leaked_data_type': 'business_documents, financial_data',
                'risk_score': 9.3,
                'credibility_score': 9.5,
                'urgency_level': 'immediate',
                'status': 'investigating',
                'is_verified': True,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=7),
                'posted_date': datetime.utcnow() - timedelta(days=8),
                'tags': json.dumps(['ransomware', 'conti', 'manufacturing', 'historical']),
                'monitoring_priority': 'critical',
                'auto_alert': True,
                'analyst_notes': 'Active ransomware incident. Law enforcement notified.'
            },
            {
                'title': '[HISTORICAL] Indian University Student Database - 300K Records',
                'description': 'Student records from multiple Indian universities posted 5 days ago.',
                'source_type': 'forum',
                'source_name': 'Education Data Forum',
                'clearnet_reference': 'https://edu-breach-monitor.example.com/uni-leak',
                'threat_category': 'data_leak',
                'severity': 'medium',
                'threat_type': 'general_threat',
                'target_sector': 'Education',
                'target_organization': 'Multiple Universities',
                'target_country': 'India',
                'is_india_related': True,
                'threat_actors': json.dumps(['Data Seller']),
                'indicators_of_compromise': json.dumps(['edu-forum.onion']),
                'leaked_data_type': 'PII, academic_records',
                'affected_records_count': 300000,
                'risk_score': 6.8,
                'credibility_score': 7.5,
                'urgency_level': 'medium',
                'status': 'new',
                'is_verified': False,
                'is_active': True,
                'discovered_date': datetime.utcnow() - timedelta(days=5),
                'posted_date': datetime.utcnow() - timedelta(days=6),
                'tags': json.dumps(['education', 'student_data', 'historical']),
                'monitoring_priority': 'medium',
                'auto_alert': False,
                'analyst_notes': 'Verification pending. Universities notified.'
            }
        ]
        
        added = 0
        for threat_data in historical_threats:
            existing = DarkWebThreat.query.filter_by(title=threat_data['title']).first()
            if not existing:
                threat = DarkWebThreat(**threat_data)
                db.session.add(threat)
                added += 1
        
        db.session.commit()
        
        print(f"✅ Added {added} historical records")
        print(f"📊 Total threats now: {DarkWebThreat.query.count()}")

def scrape_current_data():
    """Run monitoring cycle to fetch current/fresh data"""
    print_banner("🔍 Scraping Current Data (Fresh Intelligence)")
    
    with app.app_context():
        monitor = get_monitor()
        
        print("Running dark web monitoring cycle...")
        print("Fetching from clearnet threat intelligence sources...\n")
        
        # Get fresh threats
        current_threats = monitor.run_monitoring_cycle()
        
        print(f"✅ Monitoring cycle complete")
        print(f"📊 Found {len(current_threats)} current threats\n")
        
        # Add current threats to database
        added = 0
        for threat_data in current_threats:
            # Mark as current/fresh
            threat_data['tags'] = json.dumps(
                json.loads(threat_data.get('tags', '[]')) + ['current', 'fresh']
            )
            threat_data['analyst_notes'] = 'Fresh intelligence from current monitoring cycle'
            
            # Check if already exists
            existing = DarkWebThreat.query.filter_by(title=threat_data['title']).first()
            if not existing:
                threat = DarkWebThreat(**threat_data)
                db.session.add(threat)
                added += 1
            else:
                # Update last_checked timestamp
                existing.last_checked = datetime.utcnow()
        
        db.session.commit()
        
        print(f"✅ Added {added} new current threats")
        print(f"📊 Total threats in database: {DarkWebThreat.query.count()}")
        
        return current_threats

def display_results():
    """Display comprehensive results"""
    print_banner("📊 Dark Web Monitoring Results")
    
    with app.app_context():
        # Overall statistics
        total = DarkWebThreat.query.count()
        critical = DarkWebThreat.query.filter_by(severity='critical').count()
        high = DarkWebThreat.query.filter_by(severity='high').count()
        medium = DarkWebThreat.query.filter_by(severity='medium').count()
        active = DarkWebThreat.query.filter_by(is_active=True).count()
        verified = DarkWebThreat.query.filter_by(is_verified=True).count()
        
        print("OVERALL STATISTICS:")
        print(f"  Total Threats: {total}")
        print(f"  🔴 Critical: {critical}")
        print(f"  🟠 High: {high}")
        print(f"  🟡 Medium: {medium}")
        print(f"  ✅ Active: {active}")
        print(f"  ✓ Verified: {verified}")
        
        # Historical vs Current
        print("\nDATA BREAKDOWN:")
        historical = DarkWebThreat.query.filter(
            DarkWebThreat.title.like('[HISTORICAL]%')
        ).count()
        current = total - historical
        
        print(f"  📚 Historical Records: {historical}")
        print(f"  🔍 Current/Fresh Data: {current}")
        
        # Recent threats (last 24 hours)
        recent_cutoff = datetime.utcnow() - timedelta(hours=24)
        recent = DarkWebThreat.query.filter(
            DarkWebThreat.discovered_date >= recent_cutoff
        ).count()
        print(f"  ⏰ Last 24 Hours: {recent}")
        
        # Top 5 critical threats
        print("\n🚨 TOP 5 CRITICAL THREATS:")
        top_threats = DarkWebThreat.query.filter_by(
            severity='critical'
        ).order_by(DarkWebThreat.risk_score.desc()).limit(5).all()
        
        for i, threat in enumerate(top_threats, 1):
            age = (datetime.utcnow() - threat.discovered_date).days if threat.discovered_date else 0
            print(f"\n  {i}. {threat.title}")
            print(f"     Risk Score: {threat.risk_score}/10")
            print(f"     Target: {threat.target_sector}")
            print(f"     Age: {age} days ago")
            print(f"     Status: {threat.status.upper()}")
        
        # Category breakdown
        print("\n📂 THREAT CATEGORIES:")
        categories = db.session.query(
            DarkWebThreat.threat_category,
            db.func.count(DarkWebThreat.id)
        ).group_by(DarkWebThreat.threat_category).all()
        
        for category, count in categories:
            if category:
                print(f"  • {category}: {count}")
        
        # Source breakdown
        print("\n🌐 SOURCES:")
        sources = db.session.query(
            DarkWebThreat.source_type,
            db.func.count(DarkWebThreat.id)
        ).group_by(DarkWebThreat.source_type).all()
        
        for source, count in sources:
            if source:
                print(f"  • {source}: {count}")

def verify_api():
    """Verify API endpoints are working"""
    print_banner("🧪 Verifying API Endpoints")
    
    with app.test_client() as client:
        endpoints = [
            ('/api/darkweb/threats', 'GET Threats'),
            ('/api/darkweb/stats', 'GET Statistics'),
            ('/api/darkweb/dashboard', 'GET Dashboard'),
            ('/api/darkweb/search?q=india', 'Search Function')
        ]
        
        all_working = True
        for endpoint, name in endpoints:
            response = client.get(endpoint)
            status = "✅" if response.status_code == 200 else "❌"
            print(f"  {status} {name}: {response.status_code}")
            if response.status_code != 200:
                all_working = False
        
        if all_working:
            print("\n✅ All API endpoints working correctly!")
        else:
            print("\n⚠️  Some endpoints failed. Check backend logs.")

def main():
    """Main execution function"""
    print("\n" + "🕵️ "*40)
    print("  DARK WEB MONITORING - DEMO & VERIFICATION")
    print("🕵️ "*40 + "\n")
    
    print("This script will:")
    print("  1. Set up the database")
    print("  2. Load historical/previous records")
    print("  3. Scrape current data from threat intelligence sources")
    print("  4. Display comprehensive results")
    print("  5. Verify API endpoints")
    
    input("\nPress Enter to start...")
    
    # Execute steps
    setup_database()
    load_previous_records()
    scrape_current_data()
    display_results()
    verify_api()
    
    # Final instructions
    print_banner("✅ DEMO COMPLETE - SYSTEM READY")
    
    print("Your dark web monitoring system is now populated with data!")
    print("\n📍 NEXT STEPS:")
    print("  1. Start backend: python app.py")
    print("  2. Start frontend: cd ../frontend && npm start")
    print("  3. Visit: http://localhost:3000/darkweb")
    print("\n🔍 YOU WILL SEE:")
    print("  • Historical records (older threats)")
    print("  • Current/fresh data (latest intelligence)")
    print("  • Statistics and analytics")
    print("  • Critical alerts")
    print("  • Filtering and search capabilities")
    
    print("\n💡 TIP: Use filters to separate historical vs current data")
    print("    Look for [HISTORICAL] prefix in threat titles")
    
    print("\n" + "🕵️ "*40 + "\n")

if __name__ == '__main__':
    main()
