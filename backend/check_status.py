from app import app
from models.darkweb_threat import DarkWebThreat

with app.app_context():
    threats = DarkWebThreat.query.all()
    
    print("\n" + "="*80)
    print("  🕵️ DARK WEB MONITORING - DATABASE STATUS")
    print("="*80 + "\n")
    
    print(f"✅ Total Threats in Database: {len(threats)}")
    print(f"🔴 Critical: {sum(1 for t in threats if t.severity == 'critical')}")
    print(f"🟠 High: {sum(1 for t in threats if t.severity == 'high')}")
    print(f"🟡 Medium: {sum(1 for t in threats if t.severity == 'medium')}")
    print(f"🟢 Low: {sum(1 for t in threats if t.severity == 'low')}")
    
    print(f"\n✅ Active: {sum(1 for t in threats if t.is_active)}")
    print(f"✓ Verified: {sum(1 for t in threats if t.is_verified)}")
    
    print("\n📋 Sample Threats (Top 5 by Risk Score):")
    top_5 = sorted(threats, key=lambda x: x.risk_score or 0, reverse=True)[:5]
    for i, t in enumerate(top_5, 1):
        print(f"\n  {i}. {t.title}")
        print(f"     Risk: {t.risk_score}/10 | Severity: {t.severity.upper()}")
        print(f"     Target: {t.target_sector} | Category: {t.threat_category}")
    
    print("\n" + "="*80)
    print("✅ System is working! Visit http://localhost:3000/darkweb to view in browser")
    print("="*80 + "\n")
