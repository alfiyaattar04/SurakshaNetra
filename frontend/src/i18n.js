import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      "nav.dashboard": "Dashboard",
      "nav.liveMonitor": "Live Monitor",
      "nav.incidents": "Incidents",
      "nav.mapView": "Map View",
      "nav.darkWeb": "Dark Web Monitor",
      "nav.reports": "Reports",
      "nav.platforms": "Platforms",
      "nav.settings": "Settings",
      
      // Dashboard
      "dashboard.title": "Dashboard",
      "dashboard.subtitle": "Real-time cyber incident monitoring for Indian Cyber Space",
      "dashboard.autoRefresh": "Auto-refreshes every 60 seconds",
      "dashboard.live": "Live",
      "dashboard.totalIncidents": "Total Incidents",
      "dashboard.criticalIncidents": "Critical Incidents",
      "dashboard.darkWebThreats": "Dark Web Threats",
      "dashboard.platformsMonitored": "Platforms Monitored",
      "dashboard.sectorsAffected": "Sectors Affected",
      "dashboard.incidentTimeline": "Incident Timeline",
      "dashboard.severityDistribution": "Severity Distribution",
      "dashboard.topAffectedSectors": "Top Affected Sectors",
      "dashboard.topAPTGroups": "Top APT Groups",
      "dashboard.darkWebIntelligence": "Dark Web Intelligence",
      "dashboard.criticalAlerts": "Critical Alerts",
      "dashboard.highSeverity": "High Severity",
      "dashboard.verifiedThreats": "Verified Threats",
      "dashboard.viewAll": "View All",
      "dashboard.recentHighSeverity": "Recent High-Severity Incidents",
      "dashboard.noIncidents": "No recent high-severity incidents",
      
      // Live Monitor
      "live.title": "Live Monitor",
      "live.subtitle": "Real-time cyber incident tracking",
      "live.lastUpdated": "Last updated",
      "live.refreshNow": "Refresh Now",
      "live.lastHour": "Last Hour",
      "live.last24Hours": "Last 24 Hours",
      "live.activeIncidents": "Active Incidents",
      "live.critical24h": "Critical (24h)",
      "live.activityByState": "Activity by State (Last 24h)",
      "live.incidentsFeed": "Live Incidents Feed",
      "live.autoRefreshes": "Auto-refreshes every 30 seconds",
      "live.noActiveIncidents": "No active incidents in the last 24 hours",
      
      // Incidents
      "incidents.title": "Cyber Incidents",
      "incidents.subtitle": "Browse and filter all detected cyber incidents",
      "incidents.severity": "Severity",
      "incidents.sector": "Sector",
      "incidents.status": "Status",
      "incidents.timeRange": "Time Range",
      "incidents.allSeverities": "All Severities",
      "incidents.allSectors": "All Sectors",
      "incidents.allStatuses": "All Statuses",
      "incidents.critical": "Critical",
      "incidents.high": "High",
      "incidents.medium": "Medium",
      "incidents.low": "Low",
      "incidents.new": "New",
      "incidents.investigating": "Investigating",
      "incidents.resolved": "Resolved",
      "incidents.last7days": "Last 7 days",
      "incidents.last30days": "Last 30 days",
      "incidents.last90days": "Last 90 days",
      "incidents.allTime": "All time",
      "incidents.found": "Incidents Found",
      "incidents.refresh": "Refresh",
      "incidents.loading": "Loading incidents...",
      "incidents.noMatch": "No incidents found matching your filters",
      "incidents.previous": "Previous",
      "incidents.next": "Next",
      "incidents.page": "Page",
      "incidents.of": "of",
      
      // Reports
      "reports.title": "Reports & Analysis",
      "reports.subtitle": "Comprehensive incident reports and recent threats",
      "reports.refresh": "Refresh",
      "reports.executiveSummary": "Executive Summary",
      "reports.dailyReport": "Daily Report",
      "reports.weeklyReport": "Weekly Report",
      "reports.7dayOverview": "7-day overview",
      "reports.todayIncidents": "Today's incidents",
      "reports.last7days": "Last 7 days",
      "reports.recentThreats": "Recent Cyber Threats (Last 30 Days)",
      "reports.details": "Details",
      "reports.loading": "Loading report...",
      "reports.loadingThreats": "Loading recent threats...",
      "reports.noData": "No report data available",
      "reports.noThreats": "No recent threats found",
      
      // Dark Web Monitor
      "darkweb.title": "Dark Web Monitoring",
      "darkweb.subtitle": "Intelligence from dark web sources and underground forums",
      "darkweb.totalThreats": "Total Threats",
      "darkweb.criticalAlerts": "Critical Alerts",
      "darkweb.highSeverity": "High Severity",
      "darkweb.verifiedThreats": "Verified Threats",
      "darkweb.threatIntelligence": "Threat Intelligence Feed",
      "darkweb.loading": "Loading dark web intelligence...",
      "darkweb.noThreats": "No dark web threats detected",
      
      // Common
      "common.loading": "Loading...",
      "common.error": "Error",
      "common.success": "Success",
      "common.save": "Save",
      "common.cancel": "Cancel",
      "common.delete": "Delete",
      "common.edit": "Edit",
      "common.close": "Close",
      "common.search": "Search",
      "common.filter": "Filter",
      "common.export": "Export",
      "common.import": "Import",
      "common.days": "Days",
      
      // Severity levels
      "severity.critical": "CRITICAL",
      "severity.high": "HIGH",
      "severity.medium": "MEDIUM",
      "severity.low": "LOW",
      
      // Sectors
      "sector.banking": "Banking & Finance",
      "sector.healthcare": "Healthcare",
      "sector.government": "Government",
      "sector.energy": "Energy & Power",
      "sector.telecom": "Telecommunications",
      "sector.defense": "Defense",
      "sector.it": "IT & Technology",
      "sector.education": "Education",
      "sector.general": "General"
    }
  },
  hi: {
    translation: {
      // Navigation
      "nav.dashboard": "डैशबोर्ड",
      "nav.liveMonitor": "लाइव मॉनिटर",
      "nav.incidents": "घटनाएं",
      "nav.mapView": "मानचित्र दृश्य",
      "nav.darkWeb": "डार्क वेब मॉनिटर",
      "nav.reports": "रिपोर्ट",
      "nav.platforms": "प्लेटफॉर्म",
      "nav.settings": "सेटिंग्स",
      
      // Dashboard
      "dashboard.title": "डैशबोर्ड",
      "dashboard.subtitle": "भारतीय साइबर स्पेस के लिए रीयल-टाइम साइबर घटना निगरानी",
      "dashboard.autoRefresh": "हर 60 सेकंड में ऑटो-रिफ्रेश",
      "dashboard.live": "लाइव",
      "dashboard.totalIncidents": "कुल घटनाएं",
      "dashboard.criticalIncidents": "गंभीर घटनाएं",
      "dashboard.darkWebThreats": "डार्क वेब खतरे",
      "dashboard.platformsMonitored": "निगरानी किए गए प्लेटफॉर्म",
      "dashboard.sectorsAffected": "प्रभावित क्षेत्र",
      "dashboard.incidentTimeline": "घटना समयरेखा",
      "dashboard.severityDistribution": "गंभीरता वितरण",
      "dashboard.topAffectedSectors": "शीर्ष प्रभावित क्षेत्र",
      "dashboard.topAPTGroups": "शीर्ष APT समूह",
      "dashboard.darkWebIntelligence": "डार्क वेब इंटेलिजेंस",
      "dashboard.criticalAlerts": "गंभीर अलर्ट",
      "dashboard.highSeverity": "उच्च गंभीरता",
      "dashboard.verifiedThreats": "सत्यापित खतरे",
      "dashboard.viewAll": "सभी देखें",
      "dashboard.recentHighSeverity": "हाल की उच्च-गंभीरता घटनाएं",
      "dashboard.noIncidents": "कोई हालिया उच्च-गंभीरता घटनाएं नहीं",
      
      // Live Monitor
      "live.title": "लाइव मॉनिटर",
      "live.subtitle": "रीयल-टाइम साइबर घटना ट्रैकिंग",
      "live.lastUpdated": "अंतिम अपडेट",
      "live.refreshNow": "अभी रिफ्रेश करें",
      "live.lastHour": "पिछला घंटा",
      "live.last24Hours": "पिछले 24 घंटे",
      "live.activeIncidents": "सक्रिय घटनाएं",
      "live.critical24h": "गंभीर (24घं)",
      "live.activityByState": "राज्य के अनुसार गतिविधि (पिछले 24घं)",
      "live.incidentsFeed": "लाइव घटना फ़ीड",
      "live.autoRefreshes": "हर 30 सेकंड में ऑटो-रिफ्रेश",
      "live.noActiveIncidents": "पिछले 24 घंटों में कोई सक्रिय घटनाएं नहीं",
      
      // Incidents
      "incidents.title": "साइबर घटनाएं",
      "incidents.subtitle": "सभी पता लगाई गई साइबर घटनाओं को ब्राउज़ और फ़िल्टर करें",
      "incidents.severity": "गंभीरता",
      "incidents.sector": "क्षेत्र",
      "incidents.status": "स्थिति",
      "incidents.timeRange": "समय सीमा",
      "incidents.allSeverities": "सभी गंभीरताएं",
      "incidents.allSectors": "सभी क्षेत्र",
      "incidents.allStatuses": "सभी स्थितियां",
      "incidents.critical": "गंभीर",
      "incidents.high": "उच्च",
      "incidents.medium": "मध्यम",
      "incidents.low": "निम्न",
      "incidents.new": "नया",
      "incidents.investigating": "जांच में",
      "incidents.resolved": "हल किया गया",
      "incidents.last7days": "पिछले 7 दिन",
      "incidents.last30days": "पिछले 30 दिन",
      "incidents.last90days": "पिछले 90 दिन",
      "incidents.allTime": "सभी समय",
      "incidents.found": "घटनाएं मिलीं",
      "incidents.refresh": "रिफ्रेश",
      "incidents.loading": "घटनाएं लोड हो रही हैं...",
      "incidents.noMatch": "आपके फ़िल्टर से मेल खाने वाली कोई घटनाएं नहीं मिलीं",
      "incidents.previous": "पिछला",
      "incidents.next": "अगला",
      "incidents.page": "पृष्ठ",
      "incidents.of": "का",
      
      // Reports
      "reports.title": "रिपोर्ट और विश्लेषण",
      "reports.subtitle": "व्यापक घटना रिपोर्ट और हालिया खतरे",
      "reports.refresh": "रिफ्रेश",
      "reports.executiveSummary": "कार्यकारी सारांश",
      "reports.dailyReport": "दैनिक रिपोर्ट",
      "reports.weeklyReport": "साप्ताहिक रिपोर्ट",
      "reports.7dayOverview": "7-दिन का अवलोकन",
      "reports.todayIncidents": "आज की घटनाएं",
      "reports.last7days": "पिछले 7 दिन",
      "reports.recentThreats": "हालिया साइबर खतरे (पिछले 30 दिन)",
      "reports.details": "विवरण",
      "reports.loading": "रिपोर्ट लोड हो रही है...",
      "reports.loadingThreats": "हालिया खतरे लोड हो रहे हैं...",
      "reports.noData": "कोई रिपोर्ट डेटा उपलब्ध नहीं",
      "reports.noThreats": "कोई हालिया खतरे नहीं मिले",
      
      // Dark Web Monitor
      "darkweb.title": "डार्क वेब मॉनिटरिंग",
      "darkweb.subtitle": "डार्क वेब स्रोतों और भूमिगत फ़ोरम से इंटेलिजेंस",
      "darkweb.totalThreats": "कुल खतरे",
      "darkweb.criticalAlerts": "गंभीर अलर्ट",
      "darkweb.highSeverity": "उच्च गंभीरता",
      "darkweb.verifiedThreats": "सत्यापित खतरे",
      "darkweb.threatIntelligence": "खतरा इंटेलिजेंस फ़ीड",
      "darkweb.loading": "डार्क वेब इंटेलिजेंस लोड हो रही है...",
      "darkweb.noThreats": "कोई डार्क वेब खतरे नहीं मिले",
      
      // Common
      "common.loading": "लोड हो रहा है...",
      "common.error": "त्रुटि",
      "common.success": "सफलता",
      "common.save": "सहेजें",
      "common.cancel": "रद्द करें",
      "common.delete": "हटाएं",
      "common.edit": "संपादित करें",
      "common.close": "बंद करें",
      "common.search": "खोजें",
      "common.filter": "फ़िल्टर",
      "common.export": "निर्यात",
      "common.import": "आयात",
      "common.days": "दिन",
      
      // Severity levels
      "severity.critical": "गंभीर",
      "severity.high": "उच्च",
      "severity.medium": "मध्यम",
      "severity.low": "निम्न",
      
      // Sectors
      "sector.banking": "बैंकिंग और वित्त",
      "sector.healthcare": "स्वास्थ्य सेवा",
      "sector.government": "सरकार",
      "sector.energy": "ऊर्जा और बिजली",
      "sector.telecom": "दूरसंचार",
      "sector.defense": "रक्षा",
      "sector.it": "आईटी और प्रौद्योगिकी",
      "sector.education": "शिक्षा",
      "sector.general": "सामान्य"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    }
  });

export default i18n;
