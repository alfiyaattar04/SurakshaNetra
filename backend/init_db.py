from app import app
from database import db
from models.incident import Incident
from models.platform import Platform
from models.sector import Sector
from datetime import datetime

def init_database():
    """Initialize database with tables and seed data"""
    with app.app_context():
        # Create all tables
        db.create_all()
        print("✓ Database tables created")
        
        # Check if data already exists
        if Platform.query.first():
            print("✓ Database already seeded")
            return
        
        # Seed platforms
        platforms = [
            Platform(
                name="CERT-In",
                url="https://www.cert-in.org.in",
                platform_type="cert_in",
                is_active=True,
                relevance_score=1.0,
                scraping_frequency=3600
            ),
            Platform(
                name="GitHub Security Advisories",
                url="https://api.github.com/advisories",
                platform_type="github",
                is_active=True,
                relevance_score=0.9,
                scraping_frequency=7200
            ),
            Platform(
                name="The Hacker News",
                url="https://thehackernews.com",
                platform_type="news",
                is_active=True,
                relevance_score=0.85,
                scraping_frequency=3600
            ),
            Platform(
                name="BleepingComputer",
                url="https://www.bleepingcomputer.com",
                platform_type="news",
                is_active=True,
                relevance_score=0.85,
                scraping_frequency=3600
            ),
            Platform(
                name="Security Week",
                url="https://www.securityweek.com",
                platform_type="news",
                is_active=True,
                relevance_score=0.8,
                scraping_frequency=7200
            )
        ]
        
        for platform in platforms:
            db.session.add(platform)
        
        print(f"✓ Added {len(platforms)} platforms")
        
        # Seed sectors
        sectors = [
            Sector(name="Banking & Finance", is_critical=True, description="Financial institutions and payment systems"),
            Sector(name="Healthcare", is_critical=True, description="Hospitals and medical facilities"),
            Sector(name="Government", is_critical=True, description="Government agencies and services"),
            Sector(name="Energy & Power", is_critical=True, description="Power grids and energy infrastructure"),
            Sector(name="Telecommunications", is_critical=True, description="Telecom networks and ISPs"),
            Sector(name="Defense", is_critical=True, description="Military and defense organizations"),
            Sector(name="Transportation", is_critical=True, description="Railways, airports, and metro systems"),
            Sector(name="Education", is_critical=False, description="Universities and educational institutions"),
            Sector(name="IT & Technology", is_critical=False, description="Software and technology companies"),
            Sector(name="General", is_critical=False, description="Other sectors")
        ]
        
        for sector in sectors:
            db.session.add(sector)
        
        print(f"✓ Added {len(sectors)} sectors")
        
        # Add sample incident for demonstration
        sample_incident = Incident(
            title="Sample Cyber Incident - Indian Banking Sector",
            description="This is a sample incident for demonstration purposes. In production, this will be populated by scrapers.",
            source_url="https://example.com/incident",
            source_platform="Sample",
            incident_type="data_breach",
            severity="high",
            sector="Banking & Finance",
            is_india_related=True,
            confidence_score=0.85,
            discovered_date=datetime.utcnow(),
            published_date=datetime.utcnow()
        )
        
        db.session.add(sample_incident)
        print("✓ Added sample incident")
        
        # Commit all changes
        db.session.commit()
        print("\n✓ Database initialization completed successfully!")

if __name__ == '__main__':
    init_database()
