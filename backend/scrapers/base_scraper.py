import requests
from bs4 import BeautifulSoup
from abc import ABC, abstractmethod
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class BaseScraper(ABC):
    """Base class for all scrapers"""
    
    def __init__(self, platform):
        self.platform = platform
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        self.rate_limit_delay = 2  # seconds between requests
    
    @abstractmethod
    def scrape(self):
        """Implement scraping logic in subclasses"""
        pass
    
    def fetch_page(self, url):
        """Fetch a web page with error handling"""
        try:
            time.sleep(self.rate_limit_delay)
            response = self.session.get(url, timeout=30)
            response.raise_for_status()
            return response.text
        except requests.RequestException as e:
            logger.error(f"Error fetching {url}: {str(e)}")
            return None
    
    def parse_html(self, html):
        """Parse HTML content"""
        return BeautifulSoup(html, 'lxml')
    
    def extract_text(self, element):
        """Extract clean text from HTML element"""
        if element:
            return element.get_text(strip=True)
        return ""
    
    def is_relevant(self, text):
        """Check if content is relevant to cyber incidents"""
        keywords = [
            'cyber', 'hack', 'breach', 'malware', 'ransomware', 'vulnerability',
            'exploit', 'attack', 'phishing', 'data leak', 'security', 'threat',
            'apt', 'ddos', 'trojan', 'virus', 'compromise', 'incident'
        ]
        text_lower = text.lower()
        return any(keyword in text_lower for keyword in keywords)
