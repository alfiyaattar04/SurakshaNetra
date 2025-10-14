from .twitter_scraper import TwitterScraper
from .github_scraper import GitHubScraper
from .cert_in_scraper import CERTInScraper
from .news_scraper import NewsScraper
from ml_models.incident_classifier import incident_classifier
from models.incident import Incident
from database import db
# Location extraction functionality moved inline
from datetime import datetime
import logging
import threading
import time
import uuid

logger = logging.getLogger(__name__)

def get_location_from_incident(incident_data):
    """Simple location extraction from incident data"""
    # Default Indian cities for location extraction
    indian_cities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad']
    
    title = incident_data.get('title', '').lower()
    description = incident_data.get('description', '').lower()
    
    for city in indian_cities:
        if city.lower() in title or city.lower() in description:
            return {
                'city': city,
                'state': 'India',  # Simplified for now
                'country': 'India',
                'is_india_related': True
            }
    
    return {
        'city': None,
        'state': 'India',
        'country': 'India',
        'is_india_related': True
    }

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
        self.active_tasks = {}  # Changed to dict to track task details
        self.logs = []
        self.task_lock = threading.Lock()
    
    def get_scraper(self, platform):
        """Get appropriate scraper for platform type"""
        scraper_class = self.scrapers.get(platform.platform_type, NewsScraper)
        return scraper_class(platform)
    
    def scrape_platform(self, platform):
        """Scrape a specific platform"""
        task_id = str(uuid.uuid4())
        
        # Add task to active tasks immediately
        with self.task_lock:
            self.active_tasks[task_id] = {
                'platform': platform.name,
                'platform_id': platform.id,
                'status': 'starting',
                'started_at': datetime.utcnow(),
                'incidents_saved': 0
            }
        
        logger.info(f"Starting scrape for platform: {platform.name} (Task ID: {task_id})")
        self.log(f"Starting scrape for {platform.name} (Task ID: {task_id})")
        
        # Start scraping in a separate thread
        def scrape_worker():
            try:
                with self.task_lock:
                    self.active_tasks[task_id]['status'] = 'running'
                
                # Simulate some processing time to show active status
                time.sleep(2)
                
                scraper = self.get_scraper(platform)
                result = scraper.scrape()
                
                # Process and save incidents
                saved_count = 0
                for incident_data in result.get('incidents', []):
                    if self.save_incident(incident_data, platform):
                        saved_count += 1
                        with self.task_lock:
                            self.active_tasks[task_id]['incidents_saved'] = saved_count
                
                # Update platform statistics
                platform.last_scraped = datetime.utcnow()
                platform.total_incidents_found += saved_count
                db.session.commit()
                
                self.log(f"Completed scrape for {platform.name}: {saved_count} incidents saved")
                
                # Mark task as completed and remove from active tasks
                with self.task_lock:
                    self.active_tasks[task_id]['status'] = 'completed'
                    self.active_tasks[task_id]['completed_at'] = datetime.utcnow()
                    # Remove completed task after a short delay
                    threading.Timer(5.0, lambda: self.active_tasks.pop(task_id, None)).start()
                
            except Exception as e:
                logger.error(f"Error scraping {platform.name}: {str(e)}")
                self.log(f"Error scraping {platform.name}: {str(e)}")
                
                with self.task_lock:
                    self.active_tasks[task_id]['status'] = 'error'
                    self.active_tasks[task_id]['error'] = str(e)
                    # Remove error task after a short delay
                    threading.Timer(10.0, lambda: self.active_tasks.pop(task_id, None)).start()
        
        # Start the worker thread
        thread = threading.Thread(target=scrape_worker)
        thread.daemon = True
        thread.start()
        
        return {
            'task_id': task_id,
            'platform': platform.name,
            'status': 'started',
            'message': f'Scraping task started for {platform.name}'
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
        with self.task_lock:
            stopped_count = len(self.active_tasks)
            self.active_tasks.clear()
        self.log(f"All scraping tasks stopped ({stopped_count} tasks)")
    
    def get_status(self):
        """Get current scraping status"""
        with self.task_lock:
            active_count = len(self.active_tasks)
            task_details = []
            for task_id, task_info in self.active_tasks.items():
                task_details.append({
                    'task_id': task_id,
                    'platform': task_info['platform'],
                    'status': task_info['status'],
                    'started_at': task_info['started_at'].isoformat(),
                    'incidents_saved': task_info.get('incidents_saved', 0)
                })
        
        return {
            'active_tasks': active_count,
            'total_logs': len(self.logs),
            'task_details': task_details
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
