from datetime import datetime
from database import db

class DarkWebThreat(db.Model):
    __tablename__ = 'darkweb_threats'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(500), nullable=False)
    description = db.Column(db.Text, nullable=False)
    
    # Source Information
    source_type = db.Column(db.String(100))  # forum, marketplace, paste, leak_site, telegram
    source_name = db.Column(db.String(200))  # Name of the dark web source
    source_url = db.Column(db.String(1000))  # Onion URL or reference
    clearnet_reference = db.Column(db.String(1000))  # Safe clearnet reference if available
    
    # Threat Classification
    threat_category = db.Column(db.String(100))  # data_leak, credential_dump, malware, exploit, ransomware, etc.
    severity = db.Column(db.String(50))  # low, medium, high, critical
    threat_type = db.Column(db.String(100))  # targeted_attack, general_threat, intelligence
    
    # Target Information
    target_sector = db.Column(db.String(100))  # banking, healthcare, government, etc.
    target_organization = db.Column(db.String(300))
    target_country = db.Column(db.String(100), default='India')
    is_india_related = db.Column(db.Boolean, default=True)
    
    # Threat Details
    threat_actors = db.Column(db.Text)  # JSON array of known threat actors
    indicators_of_compromise = db.Column(db.Text)  # JSON array of IOCs
    leaked_data_type = db.Column(db.String(200))  # credentials, PII, financial, source_code, etc.
    affected_records_count = db.Column(db.Integer)  # Number of records if data leak
    
    # Risk Assessment
    risk_score = db.Column(db.Float)  # 0-10 risk score
    credibility_score = db.Column(db.Float)  # 0-10 source credibility
    urgency_level = db.Column(db.String(50))  # immediate, high, medium, low
    
    # Status and Tracking
    status = db.Column(db.String(50), default='new')  # new, investigating, verified, mitigated, false_positive
    is_verified = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    
    # Metadata
    discovered_date = db.Column(db.DateTime)
    posted_date = db.Column(db.DateTime)  # When posted on dark web
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_checked = db.Column(db.DateTime)
    
    # Additional Context
    tags = db.Column(db.Text)  # JSON array of tags
    related_incidents = db.Column(db.Text)  # JSON array of related incident IDs
    analyst_notes = db.Column(db.Text)
    
    # Monitoring
    monitoring_priority = db.Column(db.String(50), default='medium')  # low, medium, high, critical
    auto_alert = db.Column(db.Boolean, default=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'source_type': self.source_type,
            'source_name': self.source_name,
            'source_url': self.source_url,
            'clearnet_reference': self.clearnet_reference,
            'threat_category': self.threat_category,
            'severity': self.severity,
            'threat_type': self.threat_type,
            'target_sector': self.target_sector,
            'target_organization': self.target_organization,
            'target_country': self.target_country,
            'is_india_related': self.is_india_related,
            'threat_actors': self.threat_actors,
            'indicators_of_compromise': self.indicators_of_compromise,
            'leaked_data_type': self.leaked_data_type,
            'affected_records_count': self.affected_records_count,
            'risk_score': self.risk_score,
            'credibility_score': self.credibility_score,
            'urgency_level': self.urgency_level,
            'status': self.status,
            'is_verified': self.is_verified,
            'is_active': self.is_active,
            'discovered_date': self.discovered_date.isoformat() if self.discovered_date else None,
            'posted_date': self.posted_date.isoformat() if self.posted_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'last_checked': self.last_checked.isoformat() if self.last_checked else None,
            'tags': self.tags,
            'related_incidents': self.related_incidents,
            'analyst_notes': self.analyst_notes,
            'monitoring_priority': self.monitoring_priority,
            'auto_alert': self.auto_alert
        }
