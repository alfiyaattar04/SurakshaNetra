from .twitter_scraper import TwitterScraper
from .github_scraper import GitHubScraper
from .cert_in_scraper import CERTInScraper
from .news_scraper import NewsScraper
from ml_models.incident_classifier import incident_classifier
from models.incident import Incident
from database import db
from utils.location_extractor import get_location_from_incident
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class ScraperManager:
    """Manages all scraping operations"""
    
    def __init__(self):
        self.scrapers = {
            'twitter': TwitterScraper,
            'github': GitHubScraper,
            'cert_in': CERTInScraper,
            'news': NewsScraper,
            'social_media': TwitterScraper,
            'forum': NewsScraper  # Generic scraper for forums
        }
        self.active_tasks = []
        self.logs = []
    
    def get_scraper(self, platform):
        """Get appropriate scraper for platform type"""
        scraper_class = self.scrapers.get(platform.platform_type, NewsScraper)
        return scraper_class(platform)
    
    def scrape_platform(self, platform):
        """Scrape a specific platform"""
        logger.info(f"Starting scrape for platform: {platform.name}")
        self.log(f"Starting scrape for {platform.name}")
        
        try:
            scraper = self.get_scraper(platform)
            result = scraper.scrape()
            
            # Process and save incidents
            saved_count = 0
            for incident_data in result.get('incidents', []):
                if self.save_incident(incident_data, platform):
                    saved_count += 1
            
            # Update platform statistics
            platform.last_scraped = datetime.utcnow()
            platform.total_incidents_found += saved_count
            db.session.commit()
            
            self.log(f"Completed scrape for {platform.name}: {saved_count} incidents saved")
            
            return {
                'platform': platform.name,
                'status': 'success',
                'incidents_found': result.get('incidents_found', 0),
                'incidents_saved': saved_count
            }
            
        except Exception as e:
            logger.error(f"Error scraping {platform.name}: {str(e)}")
            self.log(f"Error scraping {platform.name}: {str(e)}")
            return {
                'platform': platform.name,
                'status': 'error',
                'error': str(e)
            }
    
    def save_incident(self, incident_data, platform):
        """Save incident to database with ML classification"""
        try:
            # Check if incident already exists (by URL)
            existing = Incident.query.filter_by(source_url=incident_data.get('source_url')).first()
            if existing:
                return False
            
            # Classify incident using ML
            classification = incident_classifier.classify_incident(
                incident_data.get('title', ''),
                incident_data.get('description', '')
            )
            
            # Only save if India-related or high confidence
            if not classification['is_india_related'] and classification['confidence_score'] < 0.6:
                return False
            
            # Extract location data
            location = get_location_from_incident(
                incident_data.get('title', ''),
                incident_data.get('description', '')
            )
            
            # Create incident
            incident = Incident(
                title=incident_data.get('title'),
                description=incident_data.get('description', ''),
                source_url=incident_data.get('source_url'),
                source_platform=platform.name,
                incident_type=','.join(classification['incident_types']),
                severity=classification['severity'],
                sector=classification['sector'],
                apt_group=classification['apt_group'],
                is_india_related=classification['is_india_related'],
                confidence_score=classification['confidence_score'],
                published_date=datetime.utcnow(),
                discovered_date=datetime.utcnow(),
                city=location.get('city'),
                state=location.get('state'),
                country=location.get('country'),
                latitude=location.get('latitude'),
                longitude=location.get('longitude'),
                is_active=True
            )
            
            db.session.add(incident)
            db.session.commit()
            
            logger.info(f"Saved incident: {incident.title[:50]}...")
            return True
            
        except Exception as e:
            logger.error(f"Error saving incident: {str(e)}")
            db.session.rollback()
            return False
    
    def stop_all(self):
        """Stop all active scraping tasks"""
        self.active_tasks = []
        self.log("All scraping tasks stopped")
    
    def get_status(self):
        """Get current scraping status"""
        return {
            'active_tasks': len(self.active_tasks),
            'total_logs': len(self.logs)
        }
    
    def log(self, message):
        """Add log entry"""
        log_entry = {
            'timestamp': datetime.utcnow().isoformat(),
            'message': message
        }
        self.logs.append(log_entry)
        if len(self.logs) > 1000:  # Keep only last 1000 logs
            self.logs = self.logs[-1000:]
    
    def get_logs(self, limit=100):
        """Get recent logs"""
        return self.logs[-limit:]
