from .base_scraper import BaseScraper
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class CERTInScraper(BaseScraper):
    """Scraper for CERT-In advisories"""
    
    def scrape(self):
        """Scrape CERT-In security advisories"""
        incidents = []
        
        # CERT-In advisories page
        url = "https://www.cert-in.org.in/s2cMainServlet?pageid=PUBVLNOTES01&VLCODE=CIVN-2024"
        
        try:
            html = self.fetch_page(url)
            if html:
                soup = self.parse_html(html)
                
                # Find advisory entries (structure may vary)
                advisories = soup.find_all('tr')
                
                for advisory in advisories[:30]:  # Limit to recent 30
                    cells = advisory.find_all('td')
                    if len(cells) >= 3:
                        title = self.extract_text(cells[1])
                        if title and self.is_relevant(title):
                            incident = {
                                'title': title,
                                'description': self.extract_text(cells[2]) if len(cells) > 2 else '',
                                'source_url': url,
                                'severity': 'high',  # CERT-In advisories are typically important
                                'sector': 'government',
                                'is_india_related': True,
                                'published_date': datetime.utcnow().isoformat()
                            }
                            incidents.append(incident)
                            
        except Exception as e:
            logger.error(f"Error scraping CERT-In: {str(e)}")
        
        return {
            'platform': self.platform.name,
            'incidents_found': len(incidents),
            'incidents': incidents,
            'status': 'success' if incidents else 'no_data'
        }
