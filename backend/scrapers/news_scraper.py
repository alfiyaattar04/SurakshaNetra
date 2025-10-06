from .base_scraper import BaseScraper
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class NewsScraper(BaseScraper):
    """Scraper for cybersecurity news websites"""
    
    def __init__(self, platform):
        super().__init__(platform)
        self.news_sources = [
            'https://thehackernews.com/',
            'https://www.bleepingcomputer.com/',
            'https://www.securityweek.com/'
        ]
    
    def scrape(self):
        """Scrape cybersecurity news websites"""
        incidents = []
        
        for source_url in self.news_sources:
            try:
                html = self.fetch_page(source_url)
                if html:
                    soup = self.parse_html(html)
                    
                    # Find article headlines (common patterns)
                    articles = soup.find_all(['article', 'div'], class_=lambda x: x and ('post' in x or 'article' in x))
                    
                    for article in articles[:10]:  # Limit per source
                        title_elem = article.find(['h2', 'h3', 'a'])
                        if title_elem:
                            title = self.extract_text(title_elem)
                            if title and self.is_relevant(title):
                                link = title_elem.get('href', '') if title_elem.name == 'a' else ''
                                if link and not link.startswith('http'):
                                    link = source_url.rstrip('/') + '/' + link.lstrip('/')
                                
                                # Check for India relevance
                                is_india = any(term in title.lower() for term in ['india', 'indian'])
                                
                                if is_india or len(incidents) < 5:  # Prioritize India-related
                                    incident = {
                                        'title': title,
                                        'description': '',
                                        'source_url': link or source_url,
                                        'is_india_related': is_india,
                                        'published_date': datetime.utcnow().isoformat()
                                    }
                                    incidents.append(incident)
                                    
            except Exception as e:
                logger.error(f"Error scraping {source_url}: {str(e)}")
        
        return {
            'platform': self.platform.name,
            'incidents_found': len(incidents),
            'incidents': incidents,
            'status': 'success' if incidents else 'no_data'
        }
