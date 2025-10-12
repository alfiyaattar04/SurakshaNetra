import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SecurityScanner = () => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResults, setScanResults] = useState(null);
  const [error, setError] = useState('');
  const [showPreventiveActions, setShowPreventiveActions] = useState(false);

  const handleScan = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError('');
    setScanResults(null);

    try {
      const response = await fetch('http://localhost:5000/api/security/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        setScanResults(data);
      } else {
        setError(data.error || 'Failed to scan website');
      }
    } catch (err) {
      setError('Network error: Please check if the backend is running');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    const colors = {
      'A+': '#22c55e',
      'A': '#16a34a',
      'B': '#eab308',
      'C': '#f97316',
      'D': '#ef4444',
      'F': '#dc2626'
    };
    return colors[grade] || '#6b7280';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      'critical': '#dc2626',
      'high': '#ef4444',
      'medium': '#f97316',
      'low': '#eab308'
    };
    return colors[severity] || '#6b7280';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'critical': '#dc2626',
      'high': '#ef4444',
      'medium': '#f97316',
      'low': '#22c55e'
    };
    return colors[priority] || '#6b7280';
  };

  const formatCheckName = (checkName) => {
    return checkName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const generatePDFReport = () => {
    if (!scanResults) return;

    const doc = new jsPDF();
    const margin = 20;

    // Header
    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('Website Security Analysis Report', margin, 30);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, margin, 45);
    doc.text(`Report for: ${scanResults.url}`, margin, 55);

    // Overall Score Section
    doc.setFontSize(16);
    doc.setTextColor(40, 40, 40);
    doc.text('Overall Security Assessment', margin, 75);
    
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text(`Security Grade: ${scanResults.security_grade}`, margin, 90);
    doc.text(`Overall Score: ${Math.round(scanResults.overall_score)}%`, margin, 100);
    doc.text(`Domain: ${scanResults.domain}`, margin, 110);
    doc.text(`Scan Date: ${new Date(scanResults.scan_timestamp).toLocaleDateString()}`, margin, 120);

    // Security Checks Table
    const securityChecksData = Object.entries(scanResults.security_checks)
      .filter(([checkName]) => checkName !== 'vulnerabilities')
      .map(([checkName, checkData]) => [
        formatCheckName(checkName),
        `${checkData.score || 0}/25`,
        checkData.score >= 20 ? 'Excellent' : checkData.score >= 15 ? 'Good' : checkData.score >= 10 ? 'Average' : 'Poor'
      ]);

    autoTable(doc, {
      startY: 135,
      head: [['Security Check', 'Score', 'Status']],
      body: securityChecksData,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246], textColor: [255, 255, 255] },
      margin: { left: margin, right: margin },
      styles: { fontSize: 10 }
    });

    // Vulnerabilities Section
    let currentY = doc.lastAutoTable.finalY + 20;
    
    if (currentY > 250) {
      doc.addPage();
      currentY = 30;
    }

    doc.setFontSize(16);
    doc.text('Vulnerabilities Found', margin, currentY);
    currentY += 15;

    if (scanResults.vulnerabilities.length > 0) {
      const vulnData = scanResults.vulnerabilities.slice(0, 10).map(vuln => [
        vuln.type,
        vuln.severity.toUpperCase(),
        vuln.description.substring(0, 80) + (vuln.description.length > 80 ? '...' : '')
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Vulnerability', 'Severity', 'Description']],
        body: vulnData,
        theme: 'grid',
        headStyles: { fillColor: [239, 68, 68], textColor: [255, 255, 255] },
        margin: { left: margin, right: margin },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 25 },
          2: { cellWidth: 'auto' }
        }
      });
      currentY = doc.lastAutoTable.finalY + 10;
    } else {
      doc.setFontSize(12);
      doc.text('No vulnerabilities detected - Your website appears to be secure!', margin, currentY);
      currentY += 20;
    }

    // Recommendations Section
    if (scanResults.recommendations && scanResults.recommendations.length > 0) {
      if (currentY > 220) {
        doc.addPage();
        currentY = 30;
      }

      doc.setFontSize(16);
      doc.text('Security Recommendations', margin, currentY);
      currentY += 15;

      const recData = scanResults.recommendations.map(rec => [
        rec.title,
        rec.priority.toUpperCase(),
        rec.description.substring(0, 100) + (rec.description.length > 100 ? '...' : '')
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Recommendation', 'Priority', 'Description']],
        body: recData,
        theme: 'grid',
        headStyles: { fillColor: [34, 197, 94], textColor: [255, 255, 255] },
        margin: { left: margin, right: margin },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 25 },
          2: { cellWidth: 'auto' }
        }
      });
    }

    // Preventive Actions Section
    if (currentY > 200) {
      doc.addPage();
      currentY = 30;
    }

    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text('Preventive Action Recommendations', margin, currentY);
    currentY += 20;

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('Comprehensive security measures to protect your website from attacks', margin, currentY);
    currentY += 20;

    const preventiveActions = getPreventiveActions();
    
    preventiveActions.forEach((category, categoryIndex) => {
      // Check if we need a new page for category
      if (currentY > 220) {
        doc.addPage();
        currentY = 30;
      }

      // Category Header - Remove emoji and use clean text
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text(`${category.category} (${category.priority} Priority)`, margin, currentY);
      currentY += 15;

      // Category Actions
      category.actions.forEach((action, actionIndex) => {
        // Check if we need a new page for action
        if (currentY > 240) {
          doc.addPage();
          currentY = 30;
        }

        // Action Title
        doc.setFontSize(12);
        doc.setTextColor(60, 60, 60);
        doc.text(`${actionIndex + 1}. ${action.title}`, margin + 5, currentY);
        currentY += 12;

        // Action Description
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        const descriptionLines = doc.splitTextToSize(action.description, 160);
        doc.text(descriptionLines, margin + 10, currentY);
        currentY += descriptionLines.length * 6 + 8;

        // Implementation Steps
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        doc.text('Implementation Steps:', margin + 10, currentY);
        currentY += 10;

        action.steps.forEach((step, stepIndex) => {
          if (currentY > 265) {
            doc.addPage();
            currentY = 30;
          }
          
          doc.setFontSize(9);
          doc.setTextColor(100, 100, 100);
          const stepLines = doc.splitTextToSize(`${stepIndex + 1}. ${step}`, 150);
          doc.text(stepLines, margin + 15, currentY);
          currentY += stepLines.length * 5 + 3;
        });

        // Code Example (if exists)
        if (action.code) {
          if (currentY > 240) {
            doc.addPage();
            currentY = 30;
          }

          doc.setFontSize(10);
          doc.setTextColor(60, 60, 60);
          doc.text('Code Example:', margin + 10, currentY);
          currentY += 10;

          // Clean code without special characters
          const cleanCode = action.code
            .replace(/[^\x20-\x7E\n]/g, '') // Remove non-ASCII characters
            .replace(/\t/g, '    '); // Replace tabs with spaces

          // Code block background
          doc.setFillColor(245, 245, 245);
          const codeLines = cleanCode.split('\n').slice(0, 6); // Limit to 6 lines
          const codeHeight = codeLines.length * 5 + 10;
          doc.rect(margin + 10, currentY - 3, 150, codeHeight, 'F');

          doc.setFontSize(8);
          doc.setTextColor(0, 0, 0);
          doc.setFont('courier');
          
          codeLines.forEach((line, lineIndex) => {
            if (currentY > 270) {
              doc.addPage();
              currentY = 30;
            }
            // Clean and limit line length
            const cleanLine = line.substring(0, 70).trim();
            if (cleanLine) {
              doc.text(cleanLine, margin + 12, currentY + (lineIndex * 5) + 3);
            }
          });
          
          doc.setFont('helvetica');
          currentY += codeHeight + 8;
        }

        currentY += 8; // Space between actions
      });

      currentY += 12; // Space between categories
    });

    // Additional Security Tips
    if (currentY > 200) {
      doc.addPage();
      currentY = 30;
    }

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Additional Security Tips', margin, currentY);
    currentY += 15;

    // Regular Maintenance
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text('Regular Maintenance:', margin, currentY);
    currentY += 12;

    const maintenanceTips = [
      'Update software and plugins regularly',
      'Monitor security logs daily',
      'Perform regular security audits',
      'Test backup restoration monthly'
    ];

    maintenanceTips.forEach((tip, index) => {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`${index + 1}. ${tip}`, margin + 5, currentY);
      currentY += 8;
    });

    currentY += 12;

    // Monitoring & Alerts
    doc.setFontSize(12);
    doc.setTextColor(60, 60, 60);
    doc.text('Monitoring & Alerts:', margin, currentY);
    currentY += 12;

    const monitoringTips = [
      'Set up real-time security monitoring',
      'Configure intrusion detection alerts',
      'Monitor file integrity changes',
      'Track failed login attempts'
    ];

    monitoringTips.forEach((tip, index) => {
      if (currentY > 270) {
        doc.addPage();
        currentY = 30;
      }
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`${index + 1}. ${tip}`, margin + 5, currentY);
      currentY += 8;
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text(`SurakshaNetra Security Report - Page ${i} of ${pageCount}`, margin, doc.internal.pageSize.height - 10);
    }

    // Save the PDF
    doc.save(`security-report-${scanResults.domain}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleQuickScan = async () => {
    if (!url.trim()) {
      setError('Please enter a valid URL');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/security/quick-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Quick Check Results:\nSSL: ${data.quick_checks.ssl ? 'Secure' : 'Not Secure'}\nStatus: ${data.quick_checks.status_code}\nResponse Time: ${data.quick_checks.response_time?.toFixed(2)}s`);
      } else {
        setError(data.error || 'Quick check failed');
      }
    } catch (err) {
      setError('Network error: Please check if the backend is running');
    } finally {
      setLoading(false);
    }
  };

  const getPreventiveActions = () => {
    if (!scanResults) return [];

    const actions = [
      {
        category: "SSL/TLS Security",
        icon: "🔒",
        priority: "Critical",
        actions: [
          {
            title: "Implement HTTPS Everywhere",
            description: "Ensure all pages use HTTPS protocol",
            steps: [
              "Obtain an SSL certificate from a trusted Certificate Authority",
              "Configure your web server to use HTTPS",
              "Redirect all HTTP traffic to HTTPS",
              "Update all internal links to use HTTPS",
              "Set up HSTS (HTTP Strict Transport Security) headers"
            ],
            code: "# Apache .htaccess example\nRewriteEngine On\nRewriteCond %{HTTPS} off\nRewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]"
          },
          {
            title: "Configure Strong SSL/TLS",
            description: "Use modern encryption protocols and ciphers",
            steps: [
              "Disable SSLv2, SSLv3, and TLS 1.0/1.1",
              "Enable TLS 1.2 and TLS 1.3 only",
              "Use strong cipher suites",
              "Enable Perfect Forward Secrecy",
              "Set appropriate SSL certificate chain"
            ],
            code: "# Nginx SSL configuration\nssl_protocols TLSv1.2 TLSv1.3;\nssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;\nssl_prefer_server_ciphers off;"
          }
        ]
      },
      {
        category: "Security Headers",
        icon: "🛡️",
        priority: "High",
        actions: [
          {
            title: "Implement Security Headers",
            description: "Add essential HTTP security headers",
            steps: [
              "Add Content-Security-Policy (CSP) header",
              "Implement X-Frame-Options to prevent clickjacking",
              "Set X-Content-Type-Options to prevent MIME sniffing",
              "Add X-XSS-Protection header",
              "Configure Referrer-Policy header"
            ],
            code: `# Security Headers Configuration
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin`
          },
          {
            title: "Content Security Policy (CSP)",
            description: "Prevent XSS and data injection attacks",
            steps: [
              "Define allowed sources for scripts, styles, and images",
              "Use 'self' directive for same-origin resources",
              "Avoid 'unsafe-inline' and 'unsafe-eval'",
              "Implement nonce or hash-based CSP for inline scripts",
              "Monitor CSP violations and adjust policy"
            ],
            code: "Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{random}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;"
          }
        ]
      },
      {
        category: "Access Control",
        icon: "🔐",
        priority: "High",
        actions: [
          {
            title: "Secure Admin Areas",
            description: "Protect administrative interfaces",
            steps: [
              "Change default admin URLs (e.g., /admin, /wp-admin)",
              "Implement strong authentication (2FA/MFA)",
              "Use IP whitelisting for admin access",
              "Set up rate limiting for login attempts",
              "Monitor and log admin activities"
            ],
            code: `# .htaccess IP restriction for admin
<Files "admin.php">
  Order Deny,Allow
  Deny from all
  Allow from 192.168.1.100
</Files>`
          },
          {
            title: "File and Directory Permissions",
            description: "Set proper file system permissions",
            steps: [
              "Set directories to 755 permissions",
              "Set files to 644 permissions",
              "Restrict access to sensitive files (.env, config files)",
              "Remove or protect backup files",
              "Disable directory listing"
            ],
            code: "# Disable directory browsing\nOptions -Indexes\n\n# Protect sensitive files\n<Files ~ \"\\.(env|log|ini)$\">\n  Order allow,deny\n  Deny from all\n</Files>"
          }
        ]
      },
      {
        category: "Input Validation & Sanitization",
        icon: "🧹",
        priority: "High",
        actions: [
          {
            title: "Implement Input Validation",
            description: "Validate and sanitize all user inputs",
            steps: [
              "Validate input length, type, and format",
              "Use parameterized queries to prevent SQL injection",
              "Sanitize output to prevent XSS",
              "Implement CSRF protection",
              "Use input validation libraries"
            ],
            code: `// Example input validation (PHP)
$email = filter_var($_POST['email'], FILTER_VALIDATE_EMAIL);
if (!$email) {
    die('Invalid email format');
}

// Prepared statement for SQL
$stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
$stmt->execute([$email]);`
          }
        ]
      },
      {
        category: "Server Security",
        icon: "🖥️",
        priority: "Medium",
        actions: [
          {
            title: "Server Hardening",
            description: "Secure your web server configuration",
            steps: [
              "Keep server software updated",
              "Disable unnecessary services and modules",
              "Configure firewall rules",
              "Set up intrusion detection system",
              "Regular security audits and monitoring"
            ],
            code: `# Basic firewall rules (UFW)
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable`
          },
          {
            title: "Hide Server Information",
            description: "Prevent information disclosure",
            steps: [
              "Remove or modify server signature headers",
              "Disable server version disclosure",
              "Remove default error pages",
              "Hide technology stack information",
              "Configure custom error pages"
            ],
            code: `# Apache configuration
ServerTokens Prod
ServerSignature Off

# Nginx configuration
server_tokens off;`
          }
        ]
      },
      {
        category: "Backup & Recovery",
        icon: "💾",
        priority: "Medium",
        actions: [
          {
            title: "Implement Backup Strategy",
            description: "Ensure data recovery capabilities",
            steps: [
              "Set up automated daily backups",
              "Store backups in secure, offsite locations",
              "Test backup restoration procedures",
              "Encrypt backup files",
              "Document recovery procedures"
            ],
            code: `# Automated backup script example
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u user -p database > backup_$DATE.sql
tar -czf website_backup_$DATE.tar.gz /var/www/html
aws s3 cp website_backup_$DATE.tar.gz s3://backup-bucket/`
          }
        ]
      }
    ];

    return actions;
  };

  return (
    <div className="w-full max-w-none space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center w-full">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Website Security Scanner</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Analyze website security and get detailed vulnerability reports
          </p>
        </div>
      </div>

      {/* URL Input Section */}
      <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Enter Website URL</h3>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-slate-700 dark:text-white"
              disabled={loading}
              onKeyPress={(e) => e.key === 'Enter' && handleScan()}
            />
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handleQuickScan}
              disabled={loading}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              Quick Check
            </button>
            <button
              onClick={handleScan}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Scanning...</span>
                </div>
              ) : (
                'Full Scan'
              )}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}
      </div>

      {/* Scan Results */}
      {scanResults && (
        <div className="w-full space-y-6">
          {/* Overall Score Card */}
          <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Security Assessment</h3>
                <p className="text-gray-600 dark:text-gray-400">Overall security score for {scanResults.domain}</p>
                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={generatePDFReport}
                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
                  >
                    <span>📄</span>
                    <span>Download PDF Report</span>
                  </button>
                  <button
                    onClick={() => setShowPreventiveActions(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                  >
                    <span>🛡️</span>
                    <span>Preventive Actions</span>
                  </button>
                </div>
              </div>
              <div className="text-center">
                <div 
                  className="text-6xl font-bold mb-2"
                  style={{ color: getGradeColor(scanResults.security_grade) }}
                >
                  {scanResults.security_grade}
                </div>
                <div className="text-2xl font-semibold text-gray-700 dark:text-gray-300">
                  {Math.round(scanResults.overall_score)}%
                </div>
                <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  Scanned: {new Date(scanResults.scan_timestamp).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>


          {/* Security Checks Overview */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 w-full">
            {/* Security Checks Scores */}
            <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Security Checks</h3>
              <div className="space-y-5">
                {Object.entries(scanResults.security_checks)
                  .filter(([checkName]) => checkName !== 'vulnerabilities') // Remove vulnerabilities from security checks
                  .map(([checkName, checkData]) => (
                  <div key={checkName} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-700 dark:text-gray-300 font-medium flex-1 pr-4">{formatCheckName(checkName)}</span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 dark:bg-slate-600 rounded-full h-3 relative">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min((checkData.score || 0) * 4, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-lg font-bold text-gray-800 dark:text-gray-200 w-10 text-right">
                        {checkData.score || 0}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        /25
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vulnerabilities Summary */}
            <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 border-b border-gray-200 dark:border-slate-600 pb-2">
                Vulnerabilities Found ({scanResults.vulnerabilities.length})
              </h3>
              {scanResults.vulnerabilities.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {scanResults.vulnerabilities.slice(0, 8).map((vuln, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg border border-gray-200 dark:border-slate-600">
                      <div
                        className="w-4 h-4 rounded-full mt-0.5 flex-shrink-0 border-2 border-white dark:border-slate-800"
                        style={{ backgroundColor: getSeverityColor(vuln.severity) }}
                      ></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{vuln.type}</p>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            vuln.severity === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                            vuln.severity === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                            vuln.severity === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {vuln.severity.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{vuln.description}</p>
                      </div>
                    </div>
                  ))}
                  {scanResults.vulnerabilities.length > 8 && (
                    <div className="text-center py-2 border-t border-gray-200 dark:border-slate-600">
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                        And {scanResults.vulnerabilities.length - 8} more vulnerabilities...
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🛡️</div>
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No vulnerabilities detected</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Your website appears to be secure</p>
                </div>
              )}
            </div>
          </div>

          {/* Detailed Security Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
            {/* SSL Certificate Info */}
            {scanResults.security_checks.ssl && (
              <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 border-b border-gray-200 dark:border-slate-600 pb-2">SSL Certificate</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Status:</span>
                    <span className={`font-semibold px-2 py-1 rounded-full text-sm ${scanResults.security_checks.ssl.has_ssl ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30' : 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'}`}>
                      {scanResults.security_checks.ssl.has_ssl ? 'Valid' : 'Invalid/Missing'}
                    </span>
                  </div>
                  {scanResults.security_checks.ssl.expires && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Expires:</span>
                      <span className="text-gray-900 dark:text-white text-sm">{scanResults.security_checks.ssl.expires}</span>
                    </div>
                  )}
                  {scanResults.security_checks.ssl.days_until_expiry !== undefined && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Days Until Expiry:</span>
                      <span className={`font-semibold px-2 py-1 rounded-full text-sm ${scanResults.security_checks.ssl.days_until_expiry < 30 ? 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30' : 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30'}`}>
                        {scanResults.security_checks.ssl.days_until_expiry}
                      </span>
                    </div>
                  )}
                  {scanResults.security_checks.ssl.issuer && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Issuer:</span>
                      <span className="text-gray-900 dark:text-white text-sm text-right max-w-[150px] truncate" title={scanResults.security_checks.ssl.issuer.organizationName || 'Unknown'}>
                        {scanResults.security_checks.ssl.issuer.organizationName || 'Unknown'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* HTTP Headers */}
            {scanResults.security_checks.headers && (
              <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 border-b border-gray-200 dark:border-slate-600 pb-2">Security Headers</h3>
                <div className="space-y-3">
                  {Object.entries(scanResults.security_checks.headers.security_headers || {}).map(([header, info]) => (
                    <div key={header} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                      <span className="text-sm text-gray-600 dark:text-gray-400 font-medium flex-1 pr-2 truncate" title={header}>
                        {header.replace(/-/g, ' ')}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-lg font-bold ${info.present ? 'text-green-600' : 'text-red-600'}`}>
                          {info.present ? '✓' : '✗'}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${info.present ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30' : 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'}`}>
                          {info.present ? 'Present' : 'Missing'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Domain Information - Always show */}
            <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-5 border-b border-gray-200 dark:border-slate-600 pb-2">Domain Information</h3>
              <div className="space-y-4">
                {/* Basic Domain Info */}
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700">
                  <span className="text-gray-600 dark:text-gray-400 font-medium">Domain:</span>
                  <span className="text-gray-900 dark:text-white font-semibold font-mono">
                    {scanResults.domain}
                  </span>
                </div>
                
                {/* Domain Age */}
                {scanResults.security_checks.domain?.age_days ? (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Domain Age:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {Math.floor(scanResults.security_checks.domain.age_days / 365)} years
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Domain Age:</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">Information not available</span>
                  </div>
                )}
                
                {/* Registrar */}
                {scanResults.security_checks.domain?.registrar ? (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Registrar:</span>
                    <span className="text-gray-900 dark:text-white text-sm text-right max-w-[150px] truncate" title={scanResults.security_checks.domain.registrar}>
                      {scanResults.security_checks.domain.registrar}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Registrar:</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">Information not available</span>
                  </div>
                )}
                
                {/* Creation Date */}
                {scanResults.security_checks.domain?.creation_date ? (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Created:</span>
                    <span className="text-gray-900 dark:text-white text-sm">
                      {new Date(scanResults.security_checks.domain.creation_date).toLocaleDateString()}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-slate-700 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Created:</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">Information not available</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recommendations */}
          {scanResults.recommendations && scanResults.recommendations.length > 0 && (
            <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Security Recommendations</h3>
              <div className="space-y-4">
                {scanResults.recommendations.map((rec, index) => (
                  <div key={index} className="border-l-4 pl-4" style={{ borderColor: getPriorityColor(rec.priority) }}>
                    <div className="flex items-center space-x-2 mb-1">
                      <span
                        className="px-2 py-1 text-xs font-medium rounded-full text-white"
                        style={{ backgroundColor: getPriorityColor(rec.priority) }}
                      >
                        {rec.priority.toUpperCase()}
                      </span>
                      <h4 className="font-medium text-gray-900 dark:text-white">{rec.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{rec.description}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">Impact: {rec.impact}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technical Details */}
          <div className="w-full bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 border-b border-gray-200 dark:border-slate-600 pb-2">Technical Details</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Scan Information */}
              <div className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 border border-gray-200 dark:border-slate-600">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <span className="text-blue-600 dark:text-blue-400 mr-2">🔍</span>
                  Scan Information
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">URL:</span>
                    <span className="text-gray-900 dark:text-white text-sm font-mono bg-white dark:bg-slate-800 px-2 py-1 rounded border max-w-[200px] truncate" title={scanResults.url}>
                      {scanResults.url}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Domain:</span>
                    <span className="text-gray-900 dark:text-white text-sm font-mono bg-white dark:bg-slate-800 px-2 py-1 rounded border">
                      {scanResults.domain}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Scan Time:</span>
                    <span className="text-gray-900 dark:text-white text-sm">
                      {new Date(scanResults.scan_timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Security Grade:</span>
                    <span 
                      className="text-lg font-bold px-3 py-1 rounded-full"
                      style={{ 
                        color: getGradeColor(scanResults.security_grade),
                        backgroundColor: getGradeColor(scanResults.security_grade) + '20'
                      }}
                    >
                      {scanResults.security_grade}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary Statistics */}
              <div className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4 border border-gray-200 dark:border-slate-600">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                  <span className="text-green-600 dark:text-green-400 mr-2">📊</span>
                  Summary Statistics
                </h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Overall Score:</span>
                    <span className="text-gray-900 dark:text-white text-lg font-bold">
                      {Math.round(scanResults.overall_score)}%
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Vulnerabilities Found:</span>
                    <span className={`font-semibold px-2 py-1 rounded-full text-sm ${scanResults.vulnerabilities.length > 0 ? 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30' : 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30'}`}>
                      {scanResults.vulnerabilities.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Security Checks:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {Object.keys(scanResults.security_checks).length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-slate-600 last:border-b-0">
                    <span className="text-gray-600 dark:text-gray-400 font-medium">Recommendations:</span>
                    <span className="text-gray-900 dark:text-white font-semibold">
                      {scanResults.recommendations?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preventive Actions Modal */}
      {showPreventiveActions && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-600 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🛡️ Preventive Action Recommendations</h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Comprehensive security measures to protect your website from attacks
                  </p>
                </div>
                <button
                  onClick={() => setShowPreventiveActions(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {getPreventiveActions().map((category, categoryIndex) => (
                <div key={categoryIndex} className="border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden">
                  <div className={`p-4 ${
                    category.priority === 'Critical' ? 'bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800' :
                    category.priority === 'High' ? 'bg-orange-50 dark:bg-orange-900/20 border-b border-orange-200 dark:border-orange-800' :
                    'bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{category.icon}</span>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{category.category}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          category.priority === 'Critical' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                          category.priority === 'High' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400' :
                          'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}>
                          {category.priority} Priority
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {category.actions.map((action, actionIndex) => (
                      <div key={actionIndex} className="bg-gray-50 dark:bg-slate-700/50 rounded-lg p-4">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{action.title}</h4>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">{action.description}</p>
                        
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-900 dark:text-white mb-2">Implementation Steps:</h5>
                          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700 dark:text-gray-300">
                            {action.steps.map((step, stepIndex) => (
                              <li key={stepIndex}>{step}</li>
                            ))}
                          </ol>
                        </div>

                        {action.code && (
                          <div className="bg-gray-900 dark:bg-black rounded-lg p-4 overflow-x-auto">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-medium text-gray-300">Code Example:</span>
                              <button
                                onClick={() => navigator.clipboard.writeText(action.code)}
                                className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded"
                              >
                                Copy
                              </button>
                            </div>
                            <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                              {action.code}
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">🎯 Additional Security Tips</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700 dark:text-gray-300">
                  <div>
                    <h4 className="font-medium mb-2">Regular Maintenance:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Update software and plugins regularly</li>
                      <li>Monitor security logs daily</li>
                      <li>Perform regular security audits</li>
                      <li>Test backup restoration monthly</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Monitoring & Alerts:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Set up real-time security monitoring</li>
                      <li>Configure intrusion detection alerts</li>
                      <li>Monitor file integrity changes</li>
                      <li>Track failed login attempts</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-600 p-4">
              <div className="flex justify-end">
                <button
                  onClick={() => setShowPreventiveActions(false)}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecurityScanner;
