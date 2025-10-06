"""
Report Generator for SurakshaNetra
Generates human-readable incident reports and summaries
"""
from datetime import datetime, timedelta

class ReportGenerator:
    """Generate readable reports from incident data"""
    
    @staticmethod
    def generate_incident_summary(incident):
        """Generate a concise, readable summary of an incident"""
        
        # Severity emoji mapping
        severity_emoji = {
            'critical': '🔴',
            'high': '🟠',
            'medium': '🟡',
            'low': '🟢'
        }
        
        # Create readable summary
        summary = {
            'title': incident.title,
            'severity_badge': f"{severity_emoji.get(incident.severity, '⚪')} {incident.severity.upper() if incident.severity else 'UNKNOWN'}",
            'quick_facts': {
                'What Happened': ReportGenerator._extract_what_happened(incident),
                'Who Was Affected': ReportGenerator._extract_who_affected(incident),
                'Where': ReportGenerator._extract_location(incident),
                'When': ReportGenerator._format_timestamp(incident.created_at),
                'Impact Level': ReportGenerator._assess_impact(incident)
            },
            'threat_level': ReportGenerator._calculate_threat_level(incident),
            'recommended_actions': ReportGenerator._get_recommendations(incident),
            'technical_details': {
                'Incident Type': incident.incident_type or 'Unknown',
                'Sector': incident.sector or 'General',
                'Source': incident.source_platform,
                'Confidence': f"{(incident.confidence_score * 100):.0f}%" if incident.confidence_score else 'N/A',
                'Status': incident.status.title() if incident.status else 'New'
            }
        }
        
        if incident.apt_group:
            summary['threat_actor'] = {
                'name': incident.apt_group,
                'description': ReportGenerator._get_apt_description(incident.apt_group)
            }
        
        return summary
    
    @staticmethod
    def _extract_what_happened(incident):
        """Extract what happened in simple terms"""
        incident_type = incident.incident_type or ''
        
        descriptions = {
            'phishing': 'Fraudulent emails or messages attempting to steal credentials',
            'ransomware': 'Malicious software encrypting data and demanding payment',
            'malware': 'Malicious software infection detected',
            'data_breach': 'Unauthorized access to sensitive data',
            'ddos': 'Service disruption due to overwhelming traffic',
            'apt': 'Sophisticated, targeted cyber attack',
            'vulnerability': 'Security weakness discovered in systems',
            'fraud': 'Fraudulent cyber activity detected'
        }
        
        for key, desc in descriptions.items():
            if key in incident_type.lower():
                return desc
        
        return incident.description[:100] + '...' if incident.description else 'Cyber security incident detected'
    
    @staticmethod
    def _extract_who_affected(incident):
        """Extract who was affected"""
        if incident.target_organization:
            return incident.target_organization
        
        sector_targets = {
            'Banking & Finance': 'Banks and financial institutions',
            'Healthcare': 'Hospitals and medical facilities',
            'Government': 'Government agencies and services',
            'Defense': 'Defense and military organizations',
            'Energy & Power': 'Power grid and energy infrastructure',
            'Telecommunications': 'Telecom networks and ISPs',
            'IT & Technology': 'IT companies and tech firms',
            'Education': 'Educational institutions'
        }
        
        return sector_targets.get(incident.sector, f'{incident.sector} sector organizations' if incident.sector else 'Multiple organizations')
    
    @staticmethod
    def _extract_location(incident):
        """Extract location in readable format"""
        parts = []
        if incident.city:
            parts.append(incident.city)
        if incident.state:
            parts.append(incident.state)
        if not parts:
            parts.append(incident.country or 'India')
        
        return ', '.join(parts)
    
    @staticmethod
    def _format_timestamp(dt):
        """Format timestamp in readable format"""
        if not dt:
            return 'Unknown'
        
        now = datetime.utcnow()
        diff = now - dt
        
        if diff.days == 0:
            if diff.seconds < 3600:
                minutes = diff.seconds // 60
                return f"{minutes} minute{'s' if minutes != 1 else ''} ago"
            else:
                hours = diff.seconds // 3600
                return f"{hours} hour{'s' if hours != 1 else ''} ago"
        elif diff.days == 1:
            return "Yesterday"
        elif diff.days < 7:
            return f"{diff.days} days ago"
        else:
            return dt.strftime('%B %d, %Y')
    
    @staticmethod
    def _assess_impact(incident):
        """Assess the impact level"""
        severity = incident.severity or 'medium'
        sector = incident.sector or ''
        
        critical_sectors = ['Banking & Finance', 'Government', 'Defense', 'Energy & Power']
        
        if severity == 'critical':
            if sector in critical_sectors:
                return '🔴 SEVERE - Immediate attention required'
            return '🔴 HIGH - Urgent response needed'
        elif severity == 'high':
            if sector in critical_sectors:
                return '🟠 HIGH - Priority response required'
            return '🟠 MODERATE - Timely action needed'
        elif severity == 'medium':
            return '🟡 MODERATE - Monitor and respond'
        else:
            return '🟢 LOW - Standard monitoring'
    
    @staticmethod
    def _calculate_threat_level(incident):
        """Calculate overall threat level score"""
        score = 0
        
        # Severity scoring
        severity_scores = {'critical': 10, 'high': 7, 'medium': 4, 'low': 2}
        score += severity_scores.get(incident.severity, 4)
        
        # Sector scoring
        critical_sectors = ['Banking & Finance', 'Government', 'Defense', 'Energy & Power']
        if incident.sector in critical_sectors:
            score += 3
        
        # APT involvement
        if incident.apt_group:
            score += 3
        
        # Active status
        if incident.is_active:
            score += 2
        
        # Verified status
        if incident.is_verified:
            score += 1
        
        # Normalize to 0-10
        score = min(score, 10)
        
        if score >= 9:
            return {'level': 'CRITICAL', 'score': score, 'color': 'red', 'description': 'Immediate action required'}
        elif score >= 7:
            return {'level': 'HIGH', 'score': score, 'color': 'orange', 'description': 'Urgent attention needed'}
        elif score >= 5:
            return {'level': 'MEDIUM', 'score': score, 'color': 'yellow', 'description': 'Monitor closely'}
        else:
            return {'level': 'LOW', 'score': score, 'color': 'green', 'description': 'Standard monitoring'}
    
    @staticmethod
    def _get_recommendations(incident):
        """Get recommended actions based on incident type"""
        incident_type = incident.incident_type or ''
        severity = incident.severity or 'medium'
        
        recommendations = []
        
        # Type-specific recommendations
        if 'phishing' in incident_type.lower():
            recommendations.extend([
                '🔒 Alert users about the phishing campaign',
                '📧 Block sender domains and email addresses',
                '🎓 Conduct security awareness training',
                '🔍 Monitor for credential compromise'
            ])
        
        if 'ransomware' in incident_type.lower():
            recommendations.extend([
                '🚨 Isolate affected systems immediately',
                '💾 Restore from clean backups',
                '🔐 Reset all credentials',
                '📞 Report to CERT-In and law enforcement'
            ])
        
        if 'data_breach' in incident_type.lower() or 'breach' in incident_type.lower():
            recommendations.extend([
                '🔍 Conduct forensic investigation',
                '📢 Notify affected individuals',
                '🔒 Strengthen access controls',
                '📊 Assess data exposure scope'
            ])
        
        if 'ddos' in incident_type.lower():
            recommendations.extend([
                '🛡️ Enable DDoS mitigation services',
                '🌐 Implement rate limiting',
                '📡 Contact ISP for upstream filtering',
                '📊 Monitor traffic patterns'
            ])
        
        if 'apt' in incident_type.lower() or incident.apt_group:
            recommendations.extend([
                '🔍 Conduct comprehensive threat hunt',
                '🔒 Implement enhanced monitoring',
                '📞 Coordinate with CERT-In',
                '🛡️ Deploy advanced threat protection'
            ])
        
        # Severity-based recommendations
        if severity in ['critical', 'high']:
            recommendations.insert(0, '🚨 IMMEDIATE: Activate incident response team')
            recommendations.append('📞 Notify senior management and stakeholders')
        
        # Sector-specific recommendations
        if incident.sector == 'Banking & Finance':
            recommendations.append('💳 Monitor for fraudulent transactions')
        elif incident.sector == 'Healthcare':
            recommendations.append('🏥 Ensure patient care continuity')
        elif incident.sector == 'Government':
            recommendations.append('🏛️ Coordinate with relevant government agencies')
        
        return recommendations[:6]  # Return top 6 recommendations
    
    @staticmethod
    def _get_apt_description(apt_group):
        """Get description of APT group"""
        apt_descriptions = {
            'Sidewinder': 'Known for targeting Indian military and government organizations',
            'Transparent Tribe': 'Focuses on Indian government and military personnel',
            'Bitter': 'Targets organizations in South Asia, particularly India',
            'Patchwork': 'Conducts espionage against Indian think tanks and government',
            'Lazarus': 'North Korean state-sponsored group, financially motivated',
            'APT28': 'Russian state-sponsored group, known as Fancy Bear',
            'APT29': 'Russian state-sponsored group, known as Cozy Bear'
        }
        
        return apt_descriptions.get(apt_group, 'Advanced Persistent Threat group')
    
    @staticmethod
    def generate_daily_report(incidents):
        """Generate daily summary report"""
        if not incidents:
            return {
                'title': 'Daily Cyber Security Report',
                'date': datetime.utcnow().strftime('%B %d, %Y'),
                'summary': 'No incidents reported today',
                'total_incidents': 0
            }
        
        # Categorize incidents
        by_severity = {'critical': [], 'high': [], 'medium': [], 'low': []}
        by_sector = {}
        
        for incident in incidents:
            severity = incident.severity or 'medium'
            by_severity[severity].append(incident)
            
            sector = incident.sector or 'General'
            if sector not in by_sector:
                by_sector[sector] = []
            by_sector[sector].append(incident)
        
        # Generate summary
        report = {
            'title': '📊 Daily Cyber Security Report',
            'date': datetime.utcnow().strftime('%B %d, %Y'),
            'total_incidents': len(incidents),
            'summary': ReportGenerator._generate_executive_summary(incidents, by_severity),
            'breakdown': {
                'by_severity': {
                    'critical': len(by_severity['critical']),
                    'high': len(by_severity['high']),
                    'medium': len(by_severity['medium']),
                    'low': len(by_severity['low'])
                },
                'by_sector': {k: len(v) for k, v in by_sector.items()}
            },
            'top_threats': [
                ReportGenerator.generate_incident_summary(inc) 
                for inc in sorted(incidents, key=lambda x: ReportGenerator._calculate_threat_level(x)['score'], reverse=True)[:5]
            ],
            'recommendations': ReportGenerator._get_daily_recommendations(incidents, by_severity)
        }
        
        return report
    
    @staticmethod
    def _generate_executive_summary(incidents, by_severity):
        """Generate executive summary"""
        total = len(incidents)
        critical = len(by_severity['critical'])
        high = len(by_severity['high'])
        
        if critical > 0:
            return f"⚠️ ALERT: {total} incidents detected today, including {critical} CRITICAL and {high} HIGH severity threats requiring immediate attention."
        elif high > 0:
            return f"⚠️ {total} incidents detected today, including {high} HIGH severity threats requiring prompt response."
        else:
            return f"✅ {total} incidents detected today. No critical threats identified. Standard monitoring in effect."
    
    @staticmethod
    def _get_daily_recommendations(incidents, by_severity):
        """Get daily recommendations"""
        recommendations = []
        
        if by_severity['critical']:
            recommendations.append('🚨 Prioritize response to critical incidents')
        
        if by_severity['high']:
            recommendations.append('⚡ Address high-severity incidents within 4 hours')
        
        # Check for patterns
        apt_incidents = [i for i in incidents if i.apt_group]
        if apt_incidents:
            recommendations.append('🔍 Enhanced monitoring recommended due to APT activity')
        
        recommendations.extend([
            '📊 Review incident trends and patterns',
            '🔒 Verify security controls are functioning',
            '📢 Brief stakeholders on current threat landscape'
        ])
        
        return recommendations[:5]
