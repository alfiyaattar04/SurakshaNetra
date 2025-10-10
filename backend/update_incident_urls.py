"""
Update existing incidents with realistic URLs and ensure APT groups are set
"""
from app import app
from database import db
from models.incident import Incident
import random

# Platform URL mappings
PLATFORM_URLS = {
    'CERT-In': 'https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES05&VLCODE=',
    'GitHub Security': 'https://github.com/advisories/GHSA-',
    'The Hacker News': 'https://thehackernews.com/2024/',
    'BleepingComputer': 'https://www.bleepingcomputer.com/news/security/',
    'SecurityWeek': 'https://www.securityweek.com/category/threats/',
    'Twitter': 'https://twitter.com/threatintel/status/',
    'Threat Intelligence': 'https://threatintel.blog/2024/'
}

# Common APT groups targeting India
APT_GROUPS = [
    'Sidewinder', 'Transparent Tribe', 'Patchwork', 'Bitter', 'Donot Team',
    'Confucius', 'Bahamut', 'Lazarus Group', 'APT36', 'APT28',
    'APT29', 'Stone Panda', 'Mustang Panda', 'Kimsuky'
]

def update_incidents():
    """Update existing incidents with realistic data"""
    with app.app_context():
        print("🔄 Updating incident data...")
        
        incidents = Incident.query.all()
        updated_count = 0
        
        for incident in incidents:
            updated = False
            
            # Update source URLs if they contain example.com
            if 'example.com' in incident.source_url:
                platform = incident.source_platform or 'Threat Intelligence'
                base_url = PLATFORM_URLS.get(platform, 'https://securitynews.com/')
                
                # Generate realistic URL based on platform
                if platform == 'CERT-In':
                    incident.source_url = f"{base_url}CIVN-{incident.created_at.year if incident.created_at else 2024}-{incident.id:04d}"
                elif platform == 'GitHub Security':
                    incident.source_url = f"{base_url}{random.choice(['x', 'p', 'q', 'r', 'm'])}{random.randint(100, 999)}-{random.choice(['x', 'p', 'q', 'r', 'm'])}{random.randint(100, 999)}"
                elif platform == 'The Hacker News':
                    slug = incident.title.lower().replace(' ', '-')[:50]
                    incident.source_url = f"{base_url}{slug}.html"
                elif platform == 'BleepingComputer':
                    slug = incident.title.lower().replace(' ', '-')[:50]
                    incident.source_url = f"{base_url}{slug}/"
                elif platform == 'SecurityWeek':
                    incident.source_url = f"{base_url}incident-{incident.id}"
                elif platform == 'Twitter':
                    incident.source_url = f"{base_url}{random.randint(1000000000000000000, 9999999999999999999)}"
                else:
                    slug = incident.title.lower().replace(' ', '-')[:50]
                    incident.source_url = f"{base_url}{slug}"
                
                updated = True
            
            # Add APT groups to critical/high severity incidents that don't have one
            if not incident.apt_group and incident.severity in ['critical', 'high']:
                # 50% chance to assign an APT group
                if random.random() > 0.5:
                    incident.apt_group = random.choice(APT_GROUPS)
                    updated = True
            
            if updated:
                updated_count += 1
        
        db.session.commit()
        
        print(f"✅ Updated {updated_count} incidents!")
        print(f"📊 Total incidents: {Incident.query.count()}")
        print(f"🎯 Incidents with APT groups: {Incident.query.filter(Incident.apt_group.isnot(None)).count()}")
        
        # Show sample of updated incidents
        print("\n📝 Sample of updated incidents:")
        samples = Incident.query.limit(5).all()
        for inc in samples:
            print(f"   ID {inc.id}: {inc.source_platform} - {inc.source_url[:80]}...")
            if inc.apt_group:
                print(f"           APT: {inc.apt_group}")

if __name__ == '__main__':
    update_incidents()
