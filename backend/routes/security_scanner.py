from flask import Blueprint, request, jsonify
import requests
import ssl
import socket
import re
import urllib.parse
from datetime import datetime, timedelta
import dns.resolver
import whois
from urllib.robotparser import RobotFileParser
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor, as_completed
import time

bp = Blueprint('security_scanner', __name__, url_prefix='/api/security')

class WebsiteSecurityScanner:
    def __init__(self, url):
        self.url = self.normalize_url(url)
        self.domain = urllib.parse.urlparse(self.url).netloc
        self.results = {
            'url': self.url,
            'domain': self.domain,
            'scan_timestamp': datetime.utcnow().isoformat(),
            'overall_score': 0,
            'security_grade': 'F',
            'vulnerabilities': [],
            'security_checks': {},
            'recommendations': [],
            'technical_details': {}
        }
    
    def normalize_url(self, url):
        """Normalize URL format"""
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        return url.rstrip('/')
    
    def scan_website(self):
        """Main scanning function"""
        try:
            # Run all security checks
            checks = [
                self.check_ssl_certificate,
                self.check_http_headers,
                self.check_domain_info,
                self.check_dns_security,
                self.check_content_security,
                self.check_server_info,
                self.check_common_vulnerabilities
            ]
            
            with ThreadPoolExecutor(max_workers=5) as executor:
                futures = [executor.submit(check) for check in checks]
                for future in as_completed(futures):
                    try:
                        future.result()
                    except Exception as e:
                        print(f"Check failed: {e}")
            
            # Calculate overall score
            self.calculate_security_score()
            
            return self.results
            
        except Exception as e:
            self.results['error'] = str(e)
            return self.results
    
    def check_ssl_certificate(self):
        """Check SSL certificate security"""
        try:
            context = ssl.create_default_context()
            with socket.create_connection((self.domain, 443), timeout=10) as sock:
                with context.wrap_socket(sock, server_hostname=self.domain) as ssock:
                    cert = ssock.getpeercert()
                    
                    # Check certificate validity
                    not_after = datetime.strptime(cert['notAfter'], '%b %d %H:%M:%S %Y %Z')
                    days_until_expiry = (not_after - datetime.utcnow()).days
                    
                    ssl_info = {
                        'has_ssl': True,
                        'issuer': dict(x[0] for x in cert['issuer']),
                        'expires': cert['notAfter'],
                        'days_until_expiry': days_until_expiry,
                        'subject': dict(x[0] for x in cert['subject']),
                        'version': cert['version'],
                        'serial_number': cert['serialNumber']
                    }
                    
                    self.results['security_checks']['ssl'] = ssl_info
                    
                    # Score SSL
                    if days_until_expiry > 30:
                        self.results['security_checks']['ssl']['score'] = 25
                    elif days_until_expiry > 7:
                        self.results['security_checks']['ssl']['score'] = 15
                        self.results['vulnerabilities'].append({
                            'type': 'SSL Certificate Expiring Soon',
                            'severity': 'medium',
                            'description': f'SSL certificate expires in {days_until_expiry} days'
                        })
                    else:
                        self.results['security_checks']['ssl']['score'] = 5
                        self.results['vulnerabilities'].append({
                            'type': 'SSL Certificate Expiring',
                            'severity': 'high',
                            'description': f'SSL certificate expires in {days_until_expiry} days'
                        })
                        
        except Exception as e:
            self.results['security_checks']['ssl'] = {
                'has_ssl': False,
                'error': str(e),
                'score': 0
            }
            self.results['vulnerabilities'].append({
                'type': 'No SSL Certificate',
                'severity': 'critical',
                'description': 'Website does not have a valid SSL certificate'
            })
    
    def check_http_headers(self):
        """Check HTTP security headers"""
        try:
            response = requests.get(self.url, timeout=10, allow_redirects=True)
            headers = response.headers
            
            security_headers = {
                'Strict-Transport-Security': {'present': False, 'score': 5},
                'Content-Security-Policy': {'present': False, 'score': 5},
                'X-Frame-Options': {'present': False, 'score': 3},
                'X-Content-Type-Options': {'present': False, 'score': 3},
                'X-XSS-Protection': {'present': False, 'score': 2},
                'Referrer-Policy': {'present': False, 'score': 2}
            }
            
            total_header_score = 0
            
            for header, info in security_headers.items():
                if header in headers:
                    info['present'] = True
                    info['value'] = headers[header]
                    total_header_score += info['score']
                else:
                    self.results['vulnerabilities'].append({
                        'type': f'Missing Security Header: {header}',
                        'severity': 'medium' if info['score'] >= 5 else 'low',
                        'description': f'Security header {header} is not present'
                    })
            
            self.results['security_checks']['headers'] = {
                'security_headers': security_headers,
                'score': total_header_score,
                'status_code': response.status_code
            }
            
        except Exception as e:
            self.results['security_checks']['headers'] = {
                'error': str(e),
                'score': 0
            }
    
    def check_domain_info(self):
        """Check domain registration and age"""
        try:
            domain_info = whois.whois(self.domain)
            creation_date = domain_info.creation_date
            
            if isinstance(creation_date, list):
                creation_date = creation_date[0]
            
            if creation_date:
                domain_age = (datetime.now() - creation_date).days
                
                domain_data = {
                    'creation_date': creation_date.isoformat() if creation_date else None,
                    'age_days': domain_age,
                    'registrar': domain_info.registrar,
                    'expiration_date': domain_info.expiration_date.isoformat() if domain_info.expiration_date else None
                }
                
                # Score based on domain age
                if domain_age > 365:
                    score = 10
                elif domain_age > 90:
                    score = 7
                else:
                    score = 3
                    self.results['vulnerabilities'].append({
                        'type': 'New Domain',
                        'severity': 'low',
                        'description': f'Domain is only {domain_age} days old'
                    })
                
                domain_data['score'] = score
                self.results['security_checks']['domain'] = domain_data
            
        except Exception as e:
            self.results['security_checks']['domain'] = {
                'error': str(e),
                'score': 5
            }
    
    def check_dns_security(self):
        """Check DNS security configurations"""
        try:
            dns_info = {
                'has_spf': False,
                'has_dmarc': False,
                'has_dkim': False,
                'mx_records': [],
                'score': 0
            }
            
            # Check SPF record
            try:
                spf_records = dns.resolver.resolve(self.domain, 'TXT')
                for record in spf_records:
                    if 'v=spf1' in str(record):
                        dns_info['has_spf'] = True
                        dns_info['spf_record'] = str(record)
                        dns_info['score'] += 3
                        break
            except:
                pass
            
            # Check DMARC record
            try:
                dmarc_records = dns.resolver.resolve(f'_dmarc.{self.domain}', 'TXT')
                for record in dmarc_records:
                    if 'v=DMARC1' in str(record):
                        dns_info['has_dmarc'] = True
                        dns_info['dmarc_record'] = str(record)
                        dns_info['score'] += 3
                        break
            except:
                pass
            
            # Check MX records
            try:
                mx_records = dns.resolver.resolve(self.domain, 'MX')
                dns_info['mx_records'] = [str(record) for record in mx_records]
                if mx_records:
                    dns_info['score'] += 2
            except:
                pass
            
            self.results['security_checks']['dns'] = dns_info
            
        except Exception as e:
            self.results['security_checks']['dns'] = {
                'error': str(e),
                'score': 0
            }
    
    def check_content_security(self):
        """Check content-related security issues"""
        try:
            response = requests.get(self.url, timeout=10)
            content = response.text.lower()
            
            content_issues = []
            score = 15  # Start with full score
            
            # Check for common security issues in content
            security_patterns = {
                'exposed_admin': r'(admin|administrator|login|wp-admin)',
                'exposed_config': r'(config\.php|\.env|database\.yml)',
                'debug_info': r'(debug|error|exception|stack trace)',
                'version_disclosure': r'(version|v\d+\.\d+|powered by)',
                'directory_listing': r'(index of|parent directory)'
            }
            
            for issue_type, pattern in security_patterns.items():
                if re.search(pattern, content):
                    content_issues.append(issue_type)
                    score -= 2
                    
                    self.results['vulnerabilities'].append({
                        'type': f'Content Security Issue: {issue_type}',
                        'severity': 'medium',
                        'description': f'Potential {issue_type.replace("_", " ")} detected in page content'
                    })
            
            self.results['security_checks']['content'] = {
                'issues_found': content_issues,
                'score': max(0, score)
            }
            
        except Exception as e:
            self.results['security_checks']['content'] = {
                'error': str(e),
                'score': 10
            }
    
    def check_server_info(self):
        """Check server information disclosure"""
        try:
            response = requests.get(self.url, timeout=10)
            headers = response.headers
            
            server_info = {
                'server': headers.get('Server', 'Unknown'),
                'powered_by': headers.get('X-Powered-By', 'Unknown'),
                'score': 10
            }
            
            # Check for information disclosure
            if server_info['server'] != 'Unknown' and 'nginx' not in server_info['server'].lower():
                server_info['score'] -= 2
                self.results['vulnerabilities'].append({
                    'type': 'Server Information Disclosure',
                    'severity': 'low',
                    'description': f'Server information disclosed: {server_info["server"]}'
                })
            
            if server_info['powered_by'] != 'Unknown':
                server_info['score'] -= 2
                self.results['vulnerabilities'].append({
                    'type': 'Technology Stack Disclosure',
                    'severity': 'low',
                    'description': f'Technology stack disclosed: {server_info["powered_by"]}'
                })
            
            self.results['security_checks']['server'] = server_info
            
        except Exception as e:
            self.results['security_checks']['server'] = {
                'error': str(e),
                'score': 5
            }
    
    def check_common_vulnerabilities(self):
        """Check for common web vulnerabilities"""
        try:
            vulnerabilities_found = []
            score = 20  # Start with full score
            
            # Check for common vulnerable paths
            common_paths = [
                '/admin', '/wp-admin', '/administrator',
                '/.env', '/config.php', '/phpinfo.php',
                '/robots.txt', '/sitemap.xml'
            ]
            
            for path in common_paths:
                try:
                    test_url = self.url + path
                    response = requests.get(test_url, timeout=5)
                    
                    if response.status_code == 200:
                        if path in ['/admin', '/wp-admin', '/administrator']:
                            vulnerabilities_found.append(f'Exposed admin panel: {path}')
                            score -= 5
                        elif path in ['/.env', '/config.php', '/phpinfo.php']:
                            vulnerabilities_found.append(f'Exposed sensitive file: {path}')
                            score -= 8
                            
                except:
                    continue
            
            self.results['security_checks']['vulnerabilities'] = {
                'common_issues': vulnerabilities_found,
                'score': max(0, score)
            }
            
            # Add to main vulnerabilities list
            for vuln in vulnerabilities_found:
                severity = 'critical' if 'sensitive file' in vuln else 'high'
                self.results['vulnerabilities'].append({
                    'type': 'Common Vulnerability',
                    'severity': severity,
                    'description': vuln
                })
            
        except Exception as e:
            self.results['security_checks']['vulnerabilities'] = {
                'error': str(e),
                'score': 10
            }
    
    def calculate_security_score(self):
        """Calculate overall security score"""
        total_score = 0
        max_score = 100
        
        # Collect scores from all checks
        for check_name, check_data in self.results['security_checks'].items():
            if isinstance(check_data, dict) and 'score' in check_data:
                total_score += check_data['score']
        
        # Calculate percentage
        self.results['overall_score'] = min(100, (total_score / max_score) * 100)
        
        # Assign security grade
        score = self.results['overall_score']
        if score >= 90:
            self.results['security_grade'] = 'A+'
        elif score >= 80:
            self.results['security_grade'] = 'A'
        elif score >= 70:
            self.results['security_grade'] = 'B'
        elif score >= 60:
            self.results['security_grade'] = 'C'
        elif score >= 50:
            self.results['security_grade'] = 'D'
        else:
            self.results['security_grade'] = 'F'
        
        # Generate recommendations
        self.generate_recommendations()
    
    def generate_recommendations(self):
        """Generate security recommendations"""
        recommendations = []
        
        # SSL recommendations
        ssl_check = self.results['security_checks'].get('ssl', {})
        if not ssl_check.get('has_ssl', False):
            recommendations.append({
                'priority': 'critical',
                'title': 'Implement SSL Certificate',
                'description': 'Install a valid SSL certificate to encrypt data transmission',
                'impact': 'Prevents man-in-the-middle attacks and builds user trust'
            })
        elif ssl_check.get('days_until_expiry', 0) < 30:
            recommendations.append({
                'priority': 'high',
                'title': 'Renew SSL Certificate',
                'description': 'SSL certificate is expiring soon and needs renewal',
                'impact': 'Prevents service disruption and security warnings'
            })
        
        # Header recommendations
        headers_check = self.results['security_checks'].get('headers', {})
        if headers_check.get('score', 0) < 15:
            recommendations.append({
                'priority': 'high',
                'title': 'Implement Security Headers',
                'description': 'Add missing HTTP security headers like CSP, HSTS, X-Frame-Options',
                'impact': 'Prevents XSS, clickjacking, and other client-side attacks'
            })
        
        # DNS recommendations
        dns_check = self.results['security_checks'].get('dns', {})
        if not dns_check.get('has_spf', False) or not dns_check.get('has_dmarc', False):
            recommendations.append({
                'priority': 'medium',
                'title': 'Configure Email Security',
                'description': 'Implement SPF, DMARC, and DKIM records for email security',
                'impact': 'Prevents email spoofing and phishing attacks'
            })
        
        # Vulnerability recommendations
        vuln_check = self.results['security_checks'].get('vulnerabilities', {})
        if vuln_check.get('score', 20) < 15:
            recommendations.append({
                'priority': 'critical',
                'title': 'Fix Common Vulnerabilities',
                'description': 'Address exposed admin panels and sensitive files',
                'impact': 'Prevents unauthorized access and data breaches'
            })
        
        self.results['recommendations'] = recommendations

@bp.route('/scan', methods=['POST'])
def scan_website():
    """Scan a website for security vulnerabilities"""
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        # Initialize scanner
        scanner = WebsiteSecurityScanner(url)
        
        # Perform scan
        results = scanner.scan_website()
        
        return jsonify(results)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/quick-check', methods=['POST'])
def quick_security_check():
    """Perform a quick security check"""
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'error': 'URL is required'}), 400
        
        # Normalize URL
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url
        
        # Quick checks
        results = {
            'url': url,
            'timestamp': datetime.utcnow().isoformat(),
            'quick_checks': {}
        }
        
        # SSL check
        try:
            response = requests.get(url, timeout=10)
            results['quick_checks']['ssl'] = url.startswith('https://')
            results['quick_checks']['status_code'] = response.status_code
            results['quick_checks']['response_time'] = response.elapsed.total_seconds()
        except Exception as e:
            results['quick_checks']['error'] = str(e)
        
        return jsonify(results)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
