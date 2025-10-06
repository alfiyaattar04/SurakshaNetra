"""
Dark Web Monitoring Initialization Script

This script helps initialize and test the dark web monitoring feature.
It creates database tables, seeds sample data, and verifies the setup.
"""

import sys
from app import app, db
from models.darkweb_threat import DarkWebThreat
from scrapers.darkweb_monitor import get_monitor
import json

def print_header(text):
    """Print a formatted header"""
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60 + "\n")

def create_tables():
    """Create database tables"""
    print_header("🗄️ Creating Database Tables")
    
    try:
        with app.app_context():
            db.create_all()
            print("✅ Database tables created successfully")
            
            # Verify table exists
            inspector = db.inspect(db.engine)
            tables = inspector.get_table_names()
            
            if 'darkweb_threats' in tables:
                print("✅ darkweb_threats table verified")
            else:
                print("❌ darkweb_threats table not found")
                return False
            
            return True
    except Exception as e:
        print(f"❌ Error creating tables: {str(e)}")
        return False

def seed_sample_data():
    """Seed sample dark web threat data"""
    print_header("🌱 Seeding Sample Data")
    
    try:
        with app.app_context():
            # Check if data already exists
            existing_count = DarkWebThreat.query.count()
            
            if existing_count > 0:
                print(f"ℹ️  Database already contains {existing_count} threats")
                response = input("Do you want to add more sample data? (y/n): ")
                if response.lower() != 'y':
                    return True
            
            # Use the monitor to generate sample threats
            monitor = get_monitor()
            threats = monitor.fetch_breach_data()
            
            added = 0
            for threat_data in threats:
                # Check if threat already exists
                existing = DarkWebThreat.query.filter_by(
                    title=threat_data['title']
                ).first()
                
                if not existing:
                    # Convert datetime objects and lists to proper format
                    if 'threat_actors' in threat_data and isinstance(threat_data['threat_actors'], list):
                        threat_data['threat_actors'] = json.dumps(threat_data['threat_actors'])
                    
                    threat = DarkWebThreat(**threat_data)
                    db.session.add(threat)
                    added += 1
            
            db.session.commit()
            
            print(f"✅ Successfully added {added} new threats")
            print(f"📊 Total threats in database: {DarkWebThreat.query.count()}")
            
            return True
    except Exception as e:
        print(f"❌ Error seeding data: {str(e)}")
        db.session.rollback()
        return False

def display_statistics():
    """Display current statistics"""
    print_header("📊 Current Statistics")
    
    try:
        with app.app_context():
            total = DarkWebThreat.query.count()
            critical = DarkWebThreat.query.filter_by(severity='critical').count()
            high = DarkWebThreat.query.filter_by(severity='high').count()
            medium = DarkWebThreat.query.filter_by(severity='medium').count()
            low = DarkWebThreat.query.filter_by(severity='low').count()
            
            active = DarkWebThreat.query.filter_by(is_active=True).count()
            verified = DarkWebThreat.query.filter_by(is_verified=True).count()
            india_related = DarkWebThreat.query.filter_by(is_india_related=True).count()
            
            print(f"Total Threats: {total}")
            print(f"\nBy Severity:")
            print(f"  🔴 Critical: {critical}")
            print(f"  🟠 High: {high}")
            print(f"  🟡 Medium: {medium}")
            print(f"  🟢 Low: {low}")
            
            print(f"\nStatus:")
            print(f"  ✅ Active: {active}")
            print(f"  ✓ Verified: {verified}")
            print(f"  🇮🇳 India-Related: {india_related}")
            
            # Category breakdown
            categories = db.session.query(
                DarkWebThreat.threat_category,
                db.func.count(DarkWebThreat.id)
            ).group_by(DarkWebThreat.threat_category).all()
            
            if categories:
                print(f"\nBy Category:")
                for category, count in categories:
                    if category:
                        print(f"  • {category}: {count}")
            
            return True
    except Exception as e:
        print(f"❌ Error getting statistics: {str(e)}")
        return False

def test_api_routes():
    """Test API routes"""
    print_header("🧪 Testing API Routes")
    
    try:
        with app.test_client() as client:
            # Test GET /api/darkweb/threats
            print("Testing GET /api/darkweb/threats...")
            response = client.get('/api/darkweb/threats')
            if response.status_code == 200:
                data = response.get_json()
                print(f"  ✅ Success - Found {len(data.get('threats', []))} threats")
            else:
                print(f"  ❌ Failed - Status code: {response.status_code}")
            
            # Test GET /api/darkweb/stats
            print("Testing GET /api/darkweb/stats...")
            response = client.get('/api/darkweb/stats')
            if response.status_code == 200:
                print("  ✅ Success - Statistics retrieved")
            else:
                print(f"  ❌ Failed - Status code: {response.status_code}")
            
            # Test GET /api/darkweb/dashboard
            print("Testing GET /api/darkweb/dashboard...")
            response = client.get('/api/darkweb/dashboard')
            if response.status_code == 200:
                print("  ✅ Success - Dashboard data retrieved")
            else:
                print(f"  ❌ Failed - Status code: {response.status_code}")
            
            # Test search
            print("Testing GET /api/darkweb/search...")
            response = client.get('/api/darkweb/search?q=banking')
            if response.status_code == 200:
                print("  ✅ Success - Search working")
            else:
                print(f"  ❌ Failed - Status code: {response.status_code}")
            
            return True
    except Exception as e:
        print(f"❌ Error testing API routes: {str(e)}")
        return False

def show_sample_threats():
    """Display sample threats"""
    print_header("📋 Sample Threats")
    
    try:
        with app.app_context():
            threats = DarkWebThreat.query.order_by(
                DarkWebThreat.risk_score.desc()
            ).limit(5).all()
            
            if not threats:
                print("No threats found in database")
                return True
            
            for i, threat in enumerate(threats, 1):
                print(f"\n{i}. {threat.title}")
                print(f"   Severity: {threat.severity.upper()}")
                print(f"   Risk Score: {threat.risk_score}/10")
                print(f"   Category: {threat.threat_category}")
                print(f"   Target: {threat.target_sector}")
                print(f"   Source: {threat.source_name}")
            
            return True
    except Exception as e:
        print(f"❌ Error displaying threats: {str(e)}")
        return False

def run_monitoring_test():
    """Test the monitoring module"""
    print_header("🕵️ Testing Dark Web Monitor")
    
    try:
        monitor = get_monitor()
        print("✅ Monitor instance created")
        
        print("\nRunning monitoring cycle...")
        threats = monitor.run_monitoring_cycle()
        
        print(f"✅ Monitoring cycle complete")
        print(f"📊 Found {len(threats)} threats")
        
        if threats:
            print("\nSample threat:")
            sample = threats[0]
            print(f"  Title: {sample.get('title')}")
            print(f"  Severity: {sample.get('severity')}")
            print(f"  Risk Score: {sample.get('risk_score')}")
        
        return True
    except Exception as e:
        print(f"❌ Error testing monitor: {str(e)}")
        return False

def main():
    """Main initialization function"""
    print("\n" + "🕵️ "*20)
    print("  DARK WEB MONITORING INITIALIZATION")
    print("🕵️ "*20 + "\n")
    
    print("This script will help you set up the dark web monitoring feature.")
    print("\nSteps:")
    print("1. Create database tables")
    print("2. Seed sample data")
    print("3. Display statistics")
    print("4. Test API routes")
    print("5. Show sample threats")
    print("6. Test monitoring module")
    
    input("\nPress Enter to continue...")
    
    # Step 1: Create tables
    if not create_tables():
        print("\n❌ Failed to create tables. Exiting.")
        sys.exit(1)
    
    # Step 2: Seed data
    if not seed_sample_data():
        print("\n⚠️  Warning: Failed to seed data, but continuing...")
    
    # Step 3: Display statistics
    display_statistics()
    
    # Step 4: Test API routes
    test_api_routes()
    
    # Step 5: Show sample threats
    show_sample_threats()
    
    # Step 6: Test monitoring
    response = input("\nDo you want to test the monitoring module? (y/n): ")
    if response.lower() == 'y':
        run_monitoring_test()
    
    # Final summary
    print_header("✅ Initialization Complete")
    print("Dark Web Monitoring is now ready to use!")
    print("\nNext steps:")
    print("1. Start the backend server: python app.py")
    print("2. Start the frontend server: cd ../frontend && npm start")
    print("3. Navigate to: http://localhost:3000/darkweb")
    print("\nFor more information, see:")
    print("- DARKWEB_MONITORING.md - Comprehensive documentation")
    print("- DARKWEB_SETUP.md - Quick setup guide")
    print("\n" + "🕵️ "*20 + "\n")

if __name__ == '__main__':
    main()
