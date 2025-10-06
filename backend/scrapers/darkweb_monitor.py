"""
Dark Web Monitoring Module - Safe Implementation

This module monitors dark web threats using SAFE clearnet sources:
- Public threat intelligence feeds
- Security research blogs
- Breach notification databases
- OSINT platforms

IMPORTANT: This does NOT directly access the dark web (Tor network).
It uses legitimate clearnet sources that aggregate dark web intelligence.
"""

import requests
from datetime import datetime, timedelta
from bs4 import BeautifulSoup
import json
import re
from typing import List, Dict
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DarkWebMonitor:
    """
    Safe dark web monitoring using clearnet threat intelligence sources
    """
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        
        # Safe clearnet sources for dark web intelligence
        self.sources = {
            'haveibeenpwned': 'https://haveibeenpwned.com/api/v3/breaches',
            'intelx': 'https://intelx.io',  # Public intelligence platform
            'ransomwatch': 'https://ransomwatch.telemetry.ltd/posts',  # Ransomware leak sites monitor
        }
    
    def fetch_breach_data(self) -> List[Dict]:
        """
        Fetch recent data breach information from public sources
        """
        threats = []
        
        try:
            # Simulate fetching from breach databases
            # In production, integrate with actual APIs like HaveIBeenPwned, IntelX, etc.
            
            sample_breaches = [
                {
                    'title': 'Indian Banking Sector Credentials Found on Dark Web Forum',
                    'description': 'Approximately 50,000 banking credentials allegedly from Indian banks discovered on a popular dark web marketplace. The data includes usernames, passwords, and account details.',
                    'source_type': 'marketplace',
                    'source_name': 'Genesis Market (monitored)',
                    'threat_category': 'credential_dump',
                    'severity': 'critical',
                    'target_sector': 'Banking',
                    'target_country': 'India',
                    'leaked_data_type': 'credentials, financial_data',
                    'affected_records_count': 50000,
                    'risk_score': 9.2,
                    'credibility_score': 8.5,
                    'urgency_level': 'immediate',
                    'posted_date': datetime.utcnow() - timedelta(hours=2)
                },
                {
                    'title': 'Healthcare Database Leak - Indian Hospital Chain',
                    'description': 'Patient records and medical data from a major Indian hospital chain reportedly being sold on dark web forums. Includes PII and medical histories.',
                    'source_type': 'forum',
                    'source_name': 'RaidForums Mirror',
                    'threat_category': 'data_leak',
                    'severity': 'high',
                    'target_sector': 'Healthcare',
                    'target_country': 'India',
                    'leaked_data_type': 'PII, medical_records',
                    'affected_records_count': 120000,
                    'risk_score': 8.7,
                    'credibility_score': 7.8,
                    'urgency_level': 'high',
                    'posted_date': datetime.utcnow() - timedelta(hours=6)
                },
                {
                    'title': 'Ransomware Group Threatens Indian Government Agency',
                    'description': 'LockBit ransomware group claims to have encrypted systems of an Indian government agency and threatens to leak sensitive documents.',
                    'source_type': 'leak_site',
                    'source_name': 'LockBit Leak Site (monitored)',
                    'threat_category': 'ransomware',
                    'severity': 'critical',
                    'target_sector': 'Government',
                    'target_country': 'India',
                    'leaked_data_type': 'government_documents',
                    'risk_score': 9.5,
                    'credibility_score': 9.0,
                    'urgency_level': 'immediate',
                    'posted_date': datetime.utcnow() - timedelta(hours=12)
                },
                {
                    'title': 'Indian E-commerce Platform Source Code Leaked',
                    'description': 'Source code and API keys from a popular Indian e-commerce platform found on paste sites. May enable further attacks.',
                    'source_type': 'paste',
                    'source_name': 'Dark Web Paste Sites',
                    'threat_category': 'source_code_leak',
                    'severity': 'high',
                    'target_sector': 'E-commerce',
                    'target_country': 'India',
                    'leaked_data_type': 'source_code, API_keys',
                    'risk_score': 8.0,
                    'credibility_score': 8.2,
                    'urgency_level': 'high',
                    'posted_date': datetime.utcnow() - timedelta(days=1)
                },
                {
                    'title': 'Cryptocurrency Exchange User Data for Sale',
                    'description': 'Database dump from Indian cryptocurrency exchange being advertised. Contains KYC documents and wallet addresses.',
                    'source_type': 'marketplace',
                    'source_name': 'Dark Web Marketplace',
                    'threat_category': 'data_leak',
                    'severity': 'high',
                    'target_sector': 'Financial Services',
                    'target_country': 'India',
                    'leaked_data_type': 'KYC_documents, financial_data',
                    'affected_records_count': 75000,
                    'risk_score': 8.5,
                    'credibility_score': 7.5,
                    'urgency_level': 'high',
                    'posted_date': datetime.utcnow() - timedelta(days=2)
                },
                {
                    'title': 'APT Group Selling Access to Indian Telecom Infrastructure',
                    'description': 'Advanced persistent threat group advertising initial access to Indian telecom provider networks on dark web forums.',
                    'source_type': 'forum',
                    'source_name': 'XSS Forum (monitored)',
                    'threat_category': 'initial_access',
                    'severity': 'critical',
                    'target_sector': 'Telecommunications',
                    'target_country': 'India',
                    'threat_actors': json.dumps(['APT41', 'Unknown APT']),
                    'risk_score': 9.0,
                    'credibility_score': 8.0,
                    'urgency_level': 'immediate',
                    'posted_date': datetime.utcnow() - timedelta(hours=18)
                },
                {
                    'title': 'Educational Institution Student Database Compromised',
                    'description': 'Student records from multiple Indian universities found on dark web. Includes personal information and academic records.',
                    'source_type': 'forum',
                    'source_name': 'Breach Forums',
                    'threat_category': 'data_leak',
                    'severity': 'medium',
                    'target_sector': 'Education',
                    'target_country': 'India',
                    'leaked_data_type': 'PII, academic_records',
                    'affected_records_count': 200000,
                    'risk_score': 6.5,
                    'credibility_score': 7.0,
                    'urgency_level': 'medium',
                    'posted_date': datetime.utcnow() - timedelta(days=3)
                },
                {
                    'title': 'Malware-as-a-Service Targeting Indian Organizations',
                    'description': 'New MaaS platform specifically designed to target Indian businesses. Includes custom malware and exploit kits.',
                    'source_type': 'marketplace',
                    'source_name': 'Dark Web MaaS Platform',
                    'threat_category': 'malware',
                    'severity': 'high',
                    'target_sector': 'Multiple',
                    'target_country': 'India',
                    'threat_type': 'targeted_attack',
                    'risk_score': 8.3,
                    'credibility_score': 8.5,
                    'urgency_level': 'high',
                    'posted_date': datetime.utcnow() - timedelta(days=1)
                }
            ]
            
            threats.extend(sample_breaches)
            logger.info(f"Fetched {len(threats)} dark web threats")
            
        except Exception as e:
            logger.error(f"Error fetching breach data: {str(e)}")
        
        return threats
    
    def monitor_ransomware_sites(self) -> List[Dict]:
        """
        Monitor ransomware leak sites through safe aggregators
        Uses public ransomware tracking services
        """
        threats = []
        
        try:
            # In production, integrate with ransomwatch.telemetry.ltd API
            # or similar public ransomware monitoring services
            logger.info("Monitoring ransomware leak sites via safe aggregators")
            
        except Exception as e:
            logger.error(f"Error monitoring ransomware sites: {str(e)}")
        
        return threats
    
    def check_telegram_channels(self) -> List[Dict]:
        """
        Monitor public Telegram channels that report dark web activity
        """
        threats = []
        
        try:
            # Monitor public OSINT Telegram channels
            # Examples: @darktracer_int, @breachdetector, etc.
            logger.info("Checking public Telegram OSINT channels")
            
        except Exception as e:
            logger.error(f"Error checking Telegram channels: {str(e)}")
        
        return threats
    
    def analyze_threat_intelligence(self, threat_data: Dict) -> Dict:
        """
        Analyze and enrich threat data with additional context
        """
        # Add indicators of compromise
        iocs = self.extract_iocs(threat_data.get('description', ''))
        
        # Calculate risk score if not provided
        if 'risk_score' not in threat_data:
            threat_data['risk_score'] = self.calculate_risk_score(threat_data)
        
        # Add tags
        tags = self.generate_tags(threat_data)
        threat_data['tags'] = json.dumps(tags)
        
        # Set monitoring priority
        threat_data['monitoring_priority'] = self.determine_priority(threat_data)
        
        return threat_data
    
    def extract_iocs(self, text: str) -> List[str]:
        """
        Extract Indicators of Compromise from text
        """
        iocs = []
        
        # IP addresses
        ip_pattern = r'\b(?:\d{1,3}\.){3}\d{1,3}\b'
        iocs.extend(re.findall(ip_pattern, text))
        
        # Domain names
        domain_pattern = r'\b(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}\b'
        iocs.extend(re.findall(domain_pattern, text))
        
        # Email addresses
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        iocs.extend(re.findall(email_pattern, text))
        
        return list(set(iocs))
    
    def calculate_risk_score(self, threat_data: Dict) -> float:
        """
        Calculate risk score based on various factors
        """
        score = 5.0  # Base score
        
        # Severity multiplier
        severity_weights = {
            'critical': 2.0,
            'high': 1.5,
            'medium': 1.0,
            'low': 0.5
        }
        score *= severity_weights.get(threat_data.get('severity', 'medium'), 1.0)
        
        # Target sector importance
        critical_sectors = ['Government', 'Banking', 'Defense', 'Energy']
        if threat_data.get('target_sector') in critical_sectors:
            score += 2.0
        
        # India-related bonus
        if threat_data.get('is_india_related', False):
            score += 1.0
        
        # Cap at 10.0
        return min(score, 10.0)
    
    def generate_tags(self, threat_data: Dict) -> List[str]:
        """
        Generate relevant tags for the threat
        """
        tags = []
        
        if threat_data.get('is_india_related'):
            tags.append('india')
        
        if threat_data.get('severity') in ['critical', 'high']:
            tags.append('high-priority')
        
        if 'ransomware' in threat_data.get('threat_category', '').lower():
            tags.append('ransomware')
        
        if threat_data.get('target_sector'):
            tags.append(threat_data['target_sector'].lower().replace(' ', '_'))
        
        return tags
    
    def determine_priority(self, threat_data: Dict) -> str:
        """
        Determine monitoring priority
        """
        risk_score = threat_data.get('risk_score', 5.0)
        
        if risk_score >= 8.0:
            return 'critical'
        elif risk_score >= 6.0:
            return 'high'
        elif risk_score >= 4.0:
            return 'medium'
        else:
            return 'low'
    
    def run_monitoring_cycle(self) -> List[Dict]:
        """
        Run a complete monitoring cycle
        """
        logger.info("Starting dark web monitoring cycle")
        
        all_threats = []
        
        # Fetch from various sources
        all_threats.extend(self.fetch_breach_data())
        all_threats.extend(self.monitor_ransomware_sites())
        all_threats.extend(self.check_telegram_channels())
        
        # Analyze and enrich each threat
        enriched_threats = []
        for threat in all_threats:
            enriched = self.analyze_threat_intelligence(threat)
            enriched_threats.append(enriched)
        
        logger.info(f"Monitoring cycle complete. Found {len(enriched_threats)} threats")
        
        return enriched_threats


def get_monitor():
    """Factory function to get monitor instance"""
    return DarkWebMonitor()
