from datetime import datetime
from database import db

class Platform(db.Model):
    __tablename__ = 'platforms'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    url = db.Column(db.String(500), nullable=False, unique=True)
    platform_type = db.Column(db.String(100))  # forum, paste_site, social_media, news, github
    
    # ML Discovery
    discovered_by_ml = db.Column(db.Boolean, default=False)
    relevance_score = db.Column(db.Float)  # ML-based relevance score
    
    # Scraping Configuration
    is_active = db.Column(db.Boolean, default=True)
    scraping_frequency = db.Column(db.Integer, default=3600)  # in seconds
    last_scraped = db.Column(db.DateTime)
    scraper_config = db.Column(db.Text)  # JSON configuration for scraper
    
    # Statistics
    total_incidents_found = db.Column(db.Integer, default=0)
    success_rate = db.Column(db.Float, default=0.0)
    
    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Status
    status = db.Column(db.String(50), default='active')  # active, inactive, blocked
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'url': self.url,
            'platform_type': self.platform_type,
            'discovered_by_ml': self.discovered_by_ml,
            'relevance_score': self.relevance_score,
            'is_active': self.is_active,
            'scraping_frequency': self.scraping_frequency,
            'last_scraped': self.last_scraped.isoformat() if self.last_scraped else None,
            'total_incidents_found': self.total_incidents_found,
            'success_rate': self.success_rate,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'status': self.status
        }
