from .base_scraper import BaseScraper
import logging
import json

logger = logging.getLogger(__name__)

class GitHubScraper(BaseScraper):
    """Scraper for GitHub security advisories"""
    
    def scrape(self):
        """Scrape GitHub security advisories"""
        incidents = []
        
        # GitHub Security Advisories API (public, no auth needed for public data)
        api_url = "https://api.github.com/advisories"
        
        try:
            html = self.fetch_page(api_url)
            if html:
                advisories = json.loads(html)
                
                for advisory in advisories[:20]:  # Limit to recent 20
                    if self.is_relevant(advisory.get('summary', '')):
                        incident = {
                            'title': advisory.get('summary'),
                            'description': advisory.get('description', ''),
                            'source_url': advisory.get('html_url'),
                            'severity': advisory.get('severity', 'medium').lower(),
                            'published_date': advisory.get('published_at')
                        }
                        incidents.append(incident)
                        
        except Exception as e:
            logger.error(f"Error scraping GitHub: {str(e)}")
        
        return {
            'platform': self.platform.name,
            'incidents_found': len(incidents),
            'incidents': incidents,
            'status': 'success' if incidents else 'no_data'
        }
