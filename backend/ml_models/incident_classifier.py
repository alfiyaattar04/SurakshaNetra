import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.multiclass import OneVsRestClassifier
from sklearn.linear_model import LogisticRegression
import pickle

class IncidentClassifier:
    """Classify cyber incidents by type, severity, and sector"""
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=500, ngram_range=(1, 2))
        self.type_classifier = OneVsRestClassifier(LogisticRegression(max_iter=1000))
        self.severity_classifier = LogisticRegression(max_iter=1000)
        
        # Keywords for classification
        self.severity_keywords = {
            'critical': ['critical', 'severe', 'massive breach', 'ransomware', 'zero-day', 'nationwide'],
            'high': ['high', 'significant', 'major', 'widespread', 'data breach', 'compromise'],
            'medium': ['medium', 'moderate', 'vulnerability', 'exploit', 'attack'],
            'low': ['low', 'minor', 'attempted', 'unsuccessful', 'patched']
        }
        
        self.sector_keywords = {
            'banking': ['bank', 'financial', 'payment', 'credit card', 'atm', 'swift'],
            'healthcare': ['hospital', 'healthcare', 'medical', 'patient', 'health'],
            'government': ['government', 'ministry', 'municipal', 'public sector', 'govt'],
            'energy': ['power', 'electricity', 'energy', 'grid', 'nuclear', 'oil', 'gas'],
            'telecom': ['telecom', 'mobile', 'network', 'isp', 'broadband'],
            'defense': ['defense', 'military', 'armed forces', 'navy', 'army', 'air force'],
            'education': ['university', 'college', 'school', 'education', 'student'],
            'transportation': ['railway', 'airport', 'metro', 'transport', 'aviation'],
            'it': ['software', 'technology', 'it company', 'tech firm', 'startup']
        }
        
        self.incident_types = {
            'malware': ['malware', 'virus', 'trojan', 'ransomware', 'worm', 'backdoor'],
            'phishing': ['phishing', 'spear phishing', 'email scam', 'fake website'],
            'data_breach': ['data breach', 'leak', 'exposed', 'stolen data', 'database dump'],
            'ddos': ['ddos', 'denial of service', 'dos attack', 'flooding'],
            'apt': ['apt', 'advanced persistent threat', 'targeted attack', 'nation state'],
            'vulnerability': ['vulnerability', 'cve', 'exploit', 'zero-day', 'bug'],
            'insider_threat': ['insider', 'employee', 'internal threat'],
            'supply_chain': ['supply chain', 'third party', 'vendor compromise']
        }
    
    def classify_severity(self, text):
        """Classify incident severity based on keywords"""
        text_lower = text.lower()
        scores = {}
        
        for severity, keywords in self.severity_keywords.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            scores[severity] = score
        
        # Check for India-specific critical terms
        india_critical = ['india', 'indian', 'delhi', 'mumbai', 'bangalore', 'national']
        if any(term in text_lower for term in india_critical):
            scores['critical'] = scores.get('critical', 0) + 2
            scores['high'] = scores.get('high', 0) + 1
        
        if not any(scores.values()):
            return 'medium'
        
        return max(scores, key=scores.get)
    
    def classify_sector(self, text):
        """Classify the affected sector"""
        text_lower = text.lower()
        scores = {}
        
        for sector, keywords in self.sector_keywords.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            scores[sector] = score
        
        if not any(scores.values()):
            return 'general'
        
        return max(scores, key=scores.get)
    
    def classify_type(self, text):
        """Classify incident type"""
        text_lower = text.lower()
        types_found = []
        
        for incident_type, keywords in self.incident_types.items():
            if any(keyword in text_lower for keyword in keywords):
                types_found.append(incident_type)
        
        return types_found if types_found else ['unknown']
    
    def is_india_related(self, text):
        """Check if incident is related to India"""
        india_keywords = [
            'india', 'indian', 'delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata',
            'hyderabad', 'pune', 'ahmedabad', 'bharat', '.in', 'cert-in', 'nciipc',
            'nic', 'uidai', 'aadhaar', 'upi', 'rupay'
        ]
        
        text_lower = text.lower()
        return any(keyword in text_lower for keyword in india_keywords)
    
    def extract_apt_group(self, text):
        """Extract APT group mentions"""
        apt_patterns = [
            r'APT\d+',
            r'APT-\d+',
            r'Lazarus',
            r'Fancy Bear',
            r'Cozy Bear',
            r'Equation Group',
            r'Winnti',
            r'Turla',
            r'OceanLotus',
            r'Sidewinder',
            r'Bitter',
            r'Transparent Tribe',
            r'Patchwork'
        ]
        
        for pattern in apt_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                return match.group(0)
        
        return None
    
    def classify_incident(self, title, description):
        """Complete incident classification"""
        full_text = f"{title} {description}"
        
        return {
            'severity': self.classify_severity(full_text),
            'sector': self.classify_sector(full_text),
            'incident_types': self.classify_type(full_text),
            'is_india_related': self.is_india_related(full_text),
            'apt_group': self.extract_apt_group(full_text),
            'confidence_score': 0.75  # Basic rule-based confidence
        }

# Initialize global classifier
incident_classifier = IncidentClassifier()
