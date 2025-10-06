import re
from datetime import datetime
from urllib.parse import urlparse

def clean_text(text):
    """Clean and normalize text"""
    if not text:
        return ""
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    # Remove special characters but keep basic punctuation
    text = re.sub(r'[^\w\s.,!?-]', '', text)
    return text.strip()

def extract_domain(url):
    """Extract domain from URL"""
    try:
        parsed = urlparse(url)
        return parsed.netloc
    except:
        return ""

def is_valid_url(url):
    """Validate URL format"""
    try:
        result = urlparse(url)
        return all([result.scheme, result.netloc])
    except:
        return False

def format_datetime(dt):
    """Format datetime for display"""
    if isinstance(dt, str):
        dt = datetime.fromisoformat(dt.replace('Z', '+00:00'))
    return dt.strftime('%Y-%m-%d %H:%M:%S UTC')

def calculate_risk_score(incident):
    """Calculate risk score for an incident"""
    severity_scores = {
        'critical': 10,
        'high': 7,
        'medium': 4,
        'low': 2
    }
    
    base_score = severity_scores.get(incident.severity, 4)
    
    # Increase score for critical sectors
    if incident.sector in ['Banking & Finance', 'Government', 'Defense', 'Energy & Power']:
        base_score += 2
    
    # Increase score for verified incidents
    if incident.is_verified:
        base_score += 1
    
    # Increase score for APT involvement
    if incident.apt_group:
        base_score += 2
    
    return min(base_score, 10)  # Cap at 10
