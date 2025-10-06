"""
View Dark Web Monitoring Data
Quick script to view all threats in the database
"""

from app import app
from models.darkweb_threat import DarkWebThreat
from datetime import datetime

def view_all_threats():
    """Display all threats in a formatted way"""
    with app.app_context():
        threats = DarkWebThreat.query.order_by(DarkWebThreat.risk_score.desc()).all()
        
        print("\n" + "="*100)
        print(f"  DARK WEB THREATS DATABASE - Total: {len(threats)} threats")
        print("="*100 + "\n")
        
        if not threats:
            print("❌ No threats found in database!")
            print("\n💡 Run this to add data:")
            print("   python run_darkweb_demo.py")
            return
        
        # Statistics
        critical = sum(1 for t in threats if t.severity == 'critical')
        high = sum(1 for t in threats if t.severity == 'high')
        medium = sum(1 for t in threats if t.severity == 'medium')
        low = sum(1 for t in threats if t.severity == 'low')
        
        print(f"📊 STATISTICS:")
        print(f"   🔴 Critical: {critical}")
        print(f"   🟠 High: {high}")
        print(f"   🟡 Medium: {medium}")
        print(f"   🟢 Low: {low}")
        print(f"   ✅ Active: {sum(1 for t in threats if t.is_active)}")
        print(f"   ✓ Verified: {sum(1 for t in threats if t.is_verified)}")
        
        print("\n" + "-"*100)
        print("THREAT DETAILS:")
        print("-"*100 + "\n")
        
        for i, threat in enumerate(threats, 1):
            age_days = (datetime.utcnow() - threat.discovered_date).days if threat.discovered_date else 0
            
            # Color code severity
            severity_emoji = {
                'critical': '🔴',
                'high': '🟠',
                'medium': '🟡',
                'low': '🟢'
            }.get(threat.severity, '⚪')
            
            print(f"{i}. {severity_emoji} {threat.title}")
            print(f"   Risk Score: {threat.risk_score}/10 | Credibility: {threat.credibility_score}/10")
            print(f"   Category: {threat.threat_category} | Severity: {threat.severity.upper()}")
            print(f"   Target: {threat.target_sector} | Status: {threat.status.upper()}")
            print(f"   Source: {threat.source_name} ({threat.source_type})")
            print(f"   Age: {age_days} days | Urgency: {threat.urgency_level}")
            
            if threat.affected_records_count:
                print(f"   📊 Affected Records: {threat.affected_records_count:,}")
            
            if threat.leaked_data_type:
                print(f"   💾 Data Type: {threat.leaked_data_type}")
            
            if threat.analyst_notes:
                print(f"   📝 Notes: {threat.analyst_notes}")
            
            print()
        
        print("="*100)
        print(f"\n✅ Showing all {len(threats)} threats from database")
        print("\n💡 To view in browser:")
        print("   1. Start backend: python app.py")
        print("   2. Start frontend: cd ../frontend && npm start")
        print("   3. Visit: http://localhost:3000/darkweb")
        print("\n" + "="*100 + "\n")

if __name__ == '__main__':
    view_all_threats()
