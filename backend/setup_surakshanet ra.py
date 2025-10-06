"""
Complete setup script for SurakshaNetra v2.0
This script will:
1. Migrate the database with new columns
2. Seed historical data (6 months)
3. Verify everything is working
"""
from app import app
from database import db
from sqlalchemy import text
from models.incident import Incident
from utils.location_extractor import get_location_from_incident
from datetime import datetime, timedelta
import random

print("""
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║           🛡️  SurakshaNetra v2.0 Setup                   ║
║           सुरक्षा नेत्र - Guardian's Eye                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
""")

def step1_migrate_database():
    """Step 1: Migrate database with new columns"""
    print("\n" + "="*60)
    print("STEP 1: Database Migration")
    print("="*60)
    
    with app.app_context():
        try:
            inspector = db.inspect(db.engine)
            existing_columns = [col['name'] for col in inspector.get_columns('incidents')]
            
            new_columns = [
                ("city", "VARCHAR(100)"),
                ("state", "VARCHAR(100)"),
                ("country", "VARCHAR(100) DEFAULT 'India'"),
                ("latitude", "FLOAT"),
                ("longitude", "FLOAT"),
                ("is_active", "BOOLEAN DEFAULT 1"),
                ("last_updated", "DATETIME"),
                ("update_count", "INTEGER DEFAULT 0")
            ]
            
            added = 0
            for column_name, column_type in new_columns:
                if column_name not in existing_columns:
                    try:
                        query = f"ALTER TABLE incidents ADD COLUMN {column_name} {column_type}"
                        db.session.execute(text(query))
                        db.session.commit()
                        print(f"   ✓ Added column: {column_name}")
                        added += 1
                    except:
                        db.session.rollback()
            
            print(f"\n✅ Migration complete! Added {added} new columns.")
            return True
        except Exception as e:
            print(f"❌ Migration failed: {str(e)}")
            return False

def step2_update_existing_data():
    """Step 2: Update existing incidents with location data"""
    print("\n" + "="*60)
    print("STEP 2: Update Existing Data")
    print("="*60)
    
    with app.app_context():
        try:
            incidents = Incident.query.all()
            updated = 0
            
            for incident in incidents:
                location = get_location_from_incident(incident.title, incident.description or '')
                
                incident.city = location.get('city')
                incident.state = location.get('state')
                incident.country = location.get('country', 'India')
                incident.latitude = location.get('latitude')
                incident.longitude = location.get('longitude')
                incident.is_active = True if not hasattr(incident, 'is_active') else incident.is_active
                incident.last_updated = incident.updated_at if incident.updated_at else datetime.utcnow()
                incident.update_count = 0 if not hasattr(incident, 'update_count') else incident.update_count
                
                updated += 1
                if updated % 10 == 0:
                    db.session.commit()
            
            db.session.commit()
            print(f"✅ Updated {updated} existing incidents with location data!")
            return True
        except Exception as e:
            print(f"❌ Update failed: {str(e)}")
            db.session.rollback()
            return False

def step3_seed_historical_data():
    """Step 3: Seed 6 months of historical data"""
    print("\n" + "="*60)
    print("STEP 3: Seed Historical Data (6 months)")
    print("="*60)
    
    with app.app_context():
        existing = Incident.query.count()
        print(f"Current incidents in database: {existing}")
        
        if existing > 100:
            response = input("\n⚠️  Database has data. Add more? (yes/no): ")
            if response.lower() != 'yes':
                print("Skipping data seeding...")
                return True
        
        try:
            # Import and run seeding
            from seed_historical_data import generate_historical_incidents
            
            print("\n📊 Generating 6 months of historical data...")
            incidents_data = generate_historical_incidents(months=6, incidents_per_week=12)
            
            print(f"💾 Saving {len(incidents_data)} incidents...")
            saved = 0
            
            for data in incidents_data:
                incident = Incident(**data)
                db.session.add(incident)
                saved += 1
                
                if saved % 50 == 0:
                    db.session.commit()
                    print(f"   ✓ Saved {saved}/{len(incidents_data)}...")
            
            db.session.commit()
            print(f"\n✅ Successfully seeded {saved} historical incidents!")
            return True
            
        except Exception as e:
            print(f"❌ Seeding failed: {str(e)}")
            db.session.rollback()
            return False

def step4_verify_setup():
    """Step 4: Verify everything is working"""
    print("\n" + "="*60)
    print("STEP 4: Verification")
    print("="*60)
    
    with app.app_context():
        try:
            total = Incident.query.count()
            with_location = Incident.query.filter(Incident.latitude.isnot(None)).count()
            active = Incident.query.filter_by(is_active=True).count()
            critical = Incident.query.filter_by(severity='critical').count()
            
            # Last 24 hours
            yesterday = datetime.utcnow() - timedelta(hours=24)
            recent = Incident.query.filter(Incident.created_at >= yesterday).count()
            
            # By sector
            sectors = db.session.query(
                Incident.sector,
                db.func.count(Incident.id)
            ).group_by(Incident.sector).all()
            
            # By city
            cities = db.session.query(
                Incident.city,
                db.func.count(Incident.id)
            ).filter(Incident.city.isnot(None)).group_by(Incident.city).order_by(
                db.func.count(Incident.id).desc()
            ).limit(5).all()
            
            print("\n📊 Database Statistics:")
            print(f"   Total Incidents: {total}")
            print(f"   With Location Data: {with_location} ({with_location/total*100:.1f}%)")
            print(f"   Active Incidents: {active}")
            print(f"   Critical Incidents: {critical}")
            print(f"   Last 24 Hours: {recent}")
            
            print("\n📁 Top Sectors:")
            for sector, count in sectors[:5]:
                print(f"   {sector}: {count}")
            
            print("\n🗺️  Top Cities:")
            for city, count in cities:
                print(f"   {city}: {count}")
            
            print("\n✅ Verification complete!")
            return True
            
        except Exception as e:
            print(f"❌ Verification failed: {str(e)}")
            return False

def main():
    """Run complete setup"""
    print("\nStarting SurakshaNetra v2.0 setup...\n")
    
    # Step 1: Migrate
    if not step1_migrate_database():
        print("\n❌ Setup failed at Step 1")
        return
    
    # Step 2: Update existing
    if not step2_update_existing_data():
        print("\n❌ Setup failed at Step 2")
        return
    
    # Step 3: Seed data
    if not step3_seed_historical_data():
        print("\n❌ Setup failed at Step 3")
        return
    
    # Step 4: Verify
    if not step4_verify_setup():
        print("\n❌ Setup failed at Step 4")
        return
    
    print("\n" + "="*60)
    print("🎉 SETUP COMPLETE!")
    print("="*60)
    print("\n✅ SurakshaNetra v2.0 is ready to use!")
    print("\n📝 Next Steps:")
    print("   1. Start backend: python app.py")
    print("   2. Start frontend: npm start (in frontend folder)")
    print("   3. Visit: http://localhost:3000")
    print("\n🌟 New Features Available:")
    print("   • Live Monitor (/live)")
    print("   • Map View (/map)")
    print("   • Location Tracking")
    print("   • Real-time Updates")
    print("\n" + "="*60)

if __name__ == '__main__':
    main()
