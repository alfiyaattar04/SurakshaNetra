from datetime import datetime
from database import db

class Sector(db.Model):
    __tablename__ = 'sectors'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    is_critical = db.Column(db.Boolean, default=False)  # Critical Infrastructure
    
    # Statistics
    total_incidents = db.Column(db.Integer, default=0)
    high_severity_incidents = db.Column(db.Integer, default=0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'is_critical': self.is_critical,
            'total_incidents': self.total_incidents,
            'high_severity_incidents': self.high_severity_incidents,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
