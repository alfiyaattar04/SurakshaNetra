from datetime import datetime
from database import db

class Incident(db.Model):
    __tablename__ = 'incidents'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(500), nullable=False)
    description = db.Column(db.Text, nullable=False)
    source_url = db.Column(db.String(1000), nullable=False)
    source_platform = db.Column(db.String(200))
    
    # Classification
    incident_type = db.Column(db.String(100))  # e.g., malware, phishing, data breach
    severity = db.Column(db.String(50))  # low, medium, high, critical
    sector = db.Column(db.String(100))  # banking, healthcare, government, etc.
    
    # APT and Threat Intelligence
    apt_group = db.Column(db.String(200))
    threat_actors = db.Column(db.Text)  # JSON array of threat actors
    indicators = db.Column(db.Text)  # JSON array of IOCs (IPs, domains, hashes)
    
    # Geographic and Target Info
    target_organization = db.Column(db.String(300))
    affected_region = db.Column(db.String(200))
    is_india_related = db.Column(db.Boolean, default=True)
    
    # Location Data (for mapping)
    city = db.Column(db.String(100))
    state = db.Column(db.String(100))
    country = db.Column(db.String(100), default='India')
    latitude = db.Column(db.Float)
    longitude = db.Column(db.Float)
    
    # Real-time tracking
    is_active = db.Column(db.Boolean, default=True)
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    update_count = db.Column(db.Integer, default=0)
    
    # Metadata
    discovered_date = db.Column(db.DateTime)
    published_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # ML Classification
    confidence_score = db.Column(db.Float)  # ML model confidence
    is_verified = db.Column(db.Boolean, default=False)
    
    # Status
    status = db.Column(db.String(50), default='new')  # new, investigating, resolved, false_positive
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'source_url': self.source_url,
            'source_platform': self.source_platform,
            'incident_type': self.incident_type,
            'severity': self.severity,
            'sector': self.sector,
            'apt_group': self.apt_group,
            'threat_actors': self.threat_actors,
            'indicators': self.indicators,
            'target_organization': self.target_organization,
            'affected_region': self.affected_region,
            'is_india_related': self.is_india_related,
            'discovered_date': self.discovered_date.isoformat() if self.discovered_date else None,
            'published_date': self.published_date.isoformat() if self.published_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'confidence_score': self.confidence_score,
            'is_verified': self.is_verified,
            'status': self.status,
            'city': self.city,
            'state': self.state,
            'country': self.country,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'is_active': self.is_active,
            'last_updated': self.last_updated.isoformat() if self.last_updated else None,
            'update_count': self.update_count
        }
