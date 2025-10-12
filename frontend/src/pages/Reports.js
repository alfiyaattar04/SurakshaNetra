import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Reports = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterSector, setFilterSector] = useState('all');
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchIncidents();
  }, [days]);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/incidents/`, {
        params: { per_page: 1000, days: days }
      });
      setIncidents(response.data.incidents || []);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const generateShortTitle = (incident) => {
    if (!incident.title) return 'Cyber Security Incident';
    
    // Extract key terms and create a concise title
    const title = incident.title.toLowerCase();
    const sector = incident.sector || '';
    const type = incident.incident_type || '';
    
    if (title.includes('data breach') || title.includes('breach')) {
      return `Data Breach - ${sector || 'Unknown Sector'}`;
    } else if (title.includes('ransomware') || title.includes('malware')) {
      return `Ransomware Attack - ${sector || 'Target Unknown'}`;
    } else if (title.includes('phishing')) {
      return `Phishing Campaign - ${sector || 'Multiple Targets'}`;
    } else if (title.includes('ddos') || title.includes('denial')) {
      return `DDoS Attack - ${sector || 'Service Disruption'}`;
    } else if (title.includes('apt') || title.includes('advanced')) {
      return `APT Campaign - ${incident.apt_group || sector || 'Targeted Attack'}`;
    } else if (title.includes('vulnerability') || title.includes('exploit')) {
      return `Security Vulnerability - ${sector || type || 'System Compromise'}`;
    } else if (title.includes('fraud') || title.includes('scam')) {
      return `Cyber Fraud - ${sector || 'Financial Crime'}`;
    } else {
      // Fallback: Take first 50 characters and add sector
      const shortTitle = incident.title.substring(0, 50);
      return sector ? `${shortTitle} - ${sector}` : shortTitle;
    }
  };

  const getIncidentIcon = (incident) => {
    const title = incident.title?.toLowerCase() || '';
    const type = incident.incident_type?.toLowerCase() || '';
    
    if (title.includes('data breach') || title.includes('breach')) return '🔓';
    if (title.includes('ransomware') || title.includes('malware')) return '🦠';
    if (title.includes('phishing')) return '🎣';
    if (title.includes('ddos') || title.includes('denial')) return '⚡';
    if (title.includes('apt') || title.includes('advanced')) return '🎯';
    if (title.includes('vulnerability') || title.includes('exploit')) return '⚠️';
    if (title.includes('fraud') || title.includes('scam')) return '💳';
    if (title.includes('supply chain')) return '🔗';
    if (title.includes('insider')) return '👤';
    return '🚨';
  };

  const getDetailedDescription = (incident) => {
    // Generate a more detailed description based on available data
    const parts = [];
    
    if (incident.incident_type) {
      parts.push(`Incident Type: ${incident.incident_type}`);
    }
    
    if (incident.apt_group) {
      parts.push(`Associated with ${incident.apt_group} threat group`);
    }
    
    if (incident.city || incident.state) {
      const location = [incident.city, incident.state].filter(Boolean).join(', ');
      parts.push(`Location: ${location}, India`);
    }
    
    if (incident.sector) {
      parts.push(`Targeted Sector: ${incident.sector}`);
    }
    
    const baseDescription = incident.description || 'A cybersecurity incident has been reported affecting digital infrastructure and systems.';
    
    if (parts.length > 0) {
      return `${baseDescription}\n\nIncident Details:\n• ${parts.join('\n• ')}`;
    }
    
    return baseDescription;
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-100 border-red-500 text-red-800 dark:bg-red-900/30 dark:text-red-300',
      high: 'bg-orange-100 border-orange-500 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
      medium: 'bg-yellow-100 border-yellow-500 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
      low: 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    };
    return colors[severity?.toLowerCase()] || 'bg-gray-100 border-gray-500 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
  };

  // Export functions
  const exportToCSV = () => {
    const headers = ['ID', 'Title', 'Severity', 'Sector', 'Type', 'Location', 'APT Group', 'Date', 'Source URL'];
    const csvData = filteredIncidents.map(inc => [
      inc.id,
      `"${inc.title?.replace(/"/g, '""')}"`,
      inc.severity,
      inc.sector || '',
      inc.incident_type || '',
      `${inc.city || ''}, ${inc.state || ''}`,
      inc.apt_group || '',
      formatDate(inc.created_at),
      inc.source_url || ''
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    downloadFile(csv, 'incidents_report.csv', 'text/csv');
  };

  const exportToJSON = () => {
    const json = JSON.stringify(filteredIncidents, null, 2);
    downloadFile(json, 'incidents_report.json', 'application/json');
  };

  const exportToHTML = () => {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>SurakshaNetra Incidents Report</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #1e40af; }
    table { border-collapse: collapse; width: 100%; margin-top: 20px; }
    th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
    th { background-color: #1e40af; color: white; }
    tr:nth-child(even) { background-color: #f2f2f2; }
    .critical { background-color: #fee2e2; }
    .high { background-color: #fed7aa; }
    .medium { background-color: #fef3c7; }
    .low { background-color: #d1fae5; }
    a { color: #1e40af; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>🛡️ SurakshaNetra - Cyber Incidents Report</h1>
  <p><strong>Generated:</strong> ${new Date().toLocaleString('en-IN')}</p>
  <p><strong>Total Incidents:</strong> ${filteredIncidents.length}</p>
  <p><strong>Period:</strong> Last ${days} days</p>
  
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Title</th>
        <th>Severity</th>
        <th>Sector</th>
        <th>Type</th>
        <th>Location</th>
        <th>APT Group</th>
        <th>Date</th>
        <th>Source</th>
      </tr>
    </thead>
    <tbody>
      ${filteredIncidents.map(inc => `
        <tr class="${inc.severity?.toLowerCase()}">
          <td>${inc.id}</td>
          <td>${inc.title}</td>
          <td><strong>${inc.severity?.toUpperCase()}</strong></td>
          <td>${inc.sector || '-'}</td>
          <td>${inc.incident_type || '-'}</td>
          <td>${inc.city || ''}, ${inc.state || ''}</td>
          <td>${inc.apt_group || '-'}</td>
          <td>${formatDate(inc.created_at)}</td>
          <td>${inc.source_url ? `<a href="${inc.source_url}" target="_blank">View Source</a>` : '-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
</body>
</html>`;
    downloadFile(html, 'incidents_report.html', 'text/html');
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Filter and search
  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch = inc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         inc.sector?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = filterSeverity === 'all' || inc.severity === filterSeverity;
    const matchesSector = filterSector === 'all' || inc.sector === filterSector;
    return matchesSearch && matchesSeverity && matchesSector;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredIncidents.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredIncidents.length / itemsPerPage);

  // Get unique sectors
  const sectors = [...new Set(incidents.map(inc => inc.sector).filter(Boolean))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">📊 Incidents Report</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Comprehensive tabular view of all cyber incidents</p>
        </div>
        <button
          onClick={fetchIncidents}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Filters and Export */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">🔍 Search</label>
            <input
              type="text"
              placeholder="Search incidents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            />
          </div>

          {/* Severity Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">⚠️ Severity</label>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Sector Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">🏢 Sector</label>
            <select
              value={filterSector}
              onChange={(e) => setFilterSector(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Sectors</option>
              {sectors.map(sector => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </select>
          </div>

          {/* Time Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">📅 Time Range</label>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-slate-700 dark:text-white"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 self-center">💾 Export Data:</span>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            📄 CSV
          </button>
          <button
            onClick={exportToJSON}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            📋 JSON
          </button>
          <button
            onClick={exportToHTML}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium"
          >
            🌐 HTML
          </button>
          <span className="text-sm text-gray-500 dark:text-gray-400 self-center ml-auto">
            Showing {filteredIncidents.length} of {incidents.length} incidents
          </span>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500 dark:text-gray-400">Loading incidents...</div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">📋 All Cyber Incidents</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Overview</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Severity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Sector</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Source</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {currentItems.length > 0 ? (
                  currentItems.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white font-medium">#{incident.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white max-w-md">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{getIncidentIcon(incident)}</span>
                          <div className="font-medium line-clamp-2">{generateShortTitle(incident)}</div>
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {incident.description?.substring(0, 100) || 'No description available'}
                          {incident.description?.length > 100 && '...'}
                        </div>
                        {incident.apt_group && (
                          <div className="text-xs text-purple-600 dark:text-purple-400 mt-1 font-medium">👥 {incident.apt_group}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-semibold border ${getSeverityColor(incident.severity)}`}>
                          {incident.severity?.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{incident.sector || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{incident.incident_type || '-'}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{formatDate(incident.created_at)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-blue-600 dark:text-blue-400">🔗</span>
                          {incident.source_url ? (
                            <a
                              href={incident.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 dark:text-blue-400 hover:underline text-xs truncate block max-w-[150px]"
                              title={`Source: ${incident.source_platform || 'Unknown'} - ${incident.source_url}`}
                            >
                              {incident.source_platform || 'View Source'}
                            </a>
                          ) : (
                            <div className="text-xs">
                              <div className="font-medium text-gray-700 dark:text-gray-300">
                                {incident.source_platform || 'Security Monitor'}
                              </div>
                              <div className="text-gray-500 dark:text-gray-400 text-xs">
                                Internal Report
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <button
                          onClick={() => setSelectedIncident(incident)}
                          className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded hover:bg-primary-200 dark:hover:bg-primary-900/50 text-xs font-medium transition-colors"
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                      No incidents found matching your filters
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-gray-50 dark:bg-slate-700 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-slate-600">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredIncidents.length)} of {filteredIncidents.length} results
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-slate-600 rounded hover:bg-gray-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Previous
                </button>
                <span className="px-3 py-1 text-sm text-gray-700 dark:text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-slate-600 rounded hover:bg-gray-100 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Enhanced Detail Modal */}
      {selectedIncident && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedIncident(null)}
        >
          <div 
            className="bg-white dark:bg-slate-800 rounded-lg max-w-6xl w-full max-h-[95vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Enhanced Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{getIncidentIcon(selectedIncident)}</span>
                <div>
                  <h3 className="text-2xl font-bold">Cyber Incident Analysis</h3>
                  <p className="text-blue-100">Incident ID: #{selectedIncident.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-white hover:text-gray-200 text-3xl font-bold transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Title and Severity */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-slate-700 dark:to-slate-600 p-6 rounded-lg border-l-4 border-blue-500">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{generateShortTitle(selectedIncident)}</h2>
                <div className="flex items-center gap-4 mb-3">
                  <span className={`px-4 py-2 rounded-lg text-sm font-bold border-2 ${getSeverityColor(selectedIncident.severity)}`}>
                    🚨 {selectedIncident.severity?.toUpperCase()} SEVERITY
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Reported: {formatDate(selectedIncident.created_at)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 italic">Original Title: {selectedIncident.title}</p>
              </div>

              {/* Key Information Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Location & Impact */}
                <div className="bg-red-50 dark:bg-red-900/20 p-5 rounded-lg border-l-4 border-red-500">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">📍</span>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">Location & Impact</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Geographic Location:</span>
                      <span className="font-medium text-red-700 dark:text-red-300">
                        {selectedIncident.city ? `${selectedIncident.city}, ${selectedIncident.state || 'India'}` : 
                         selectedIncident.state ? `${selectedIncident.state}, India` : 
                         selectedIncident.affected_region || selectedIncident.country || 'Location Unknown'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Affected Sector:</span>
                      <span className="font-medium text-red-700 dark:text-red-300">{selectedIncident.sector || 'Multiple/Unknown'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">India Related:</span>
                      <span className="font-medium text-red-700 dark:text-red-300">
                        {selectedIncident.is_india_related ? '🇮🇳 Yes' : '🌍 International'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Threat Intelligence */}
                <div className="bg-purple-50 dark:bg-purple-900/20 p-5 rounded-lg border-l-4 border-purple-500">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🎯</span>
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white">Threat Intelligence</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Attack Type:</span>
                      <span className="font-medium text-purple-700 dark:text-purple-300">{selectedIncident.incident_type || 'Under Investigation'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">APT Group:</span>
                      <span className="font-medium text-purple-700 dark:text-purple-300">
                        {selectedIncident.apt_group ? `👥 ${selectedIncident.apt_group}` : 'Unknown/Unattributed'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Source Platform:</span>
                      <span className="font-medium text-purple-700 dark:text-purple-300">{selectedIncident.source_platform || 'Multiple Sources'}</span>
                    </div>
                    {selectedIncident.source_url && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Source Available:</span>
                        <span className="font-medium text-purple-700 dark:text-purple-300">🔗 Yes</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Detailed Analysis */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg border-l-4 border-yellow-500">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">📋</span>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Incident Analysis</h4>
                </div>
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                    {getDetailedDescription(selectedIncident)}
                  </p>
                </div>
              </div>

              {/* Technical Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-center">
                  <div className="text-2xl mb-2">🕒</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Detection Time</div>
                  <div className="font-bold text-blue-700 dark:text-blue-300">{formatDate(selectedIncident.created_at)}</div>
                </div>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg text-center">
                  <div className="text-2xl mb-2">🔍</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Status</div>
                  <div className="font-bold text-green-700 dark:text-green-300">Under Monitoring</div>
                </div>
                <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg text-center">
                  <div className="text-2xl mb-2">⚡</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Priority Level</div>
                  <div className="font-bold text-orange-700 dark:text-orange-300">{selectedIncident.severity?.toUpperCase()}</div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg border-l-4 border-green-500">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">💡</span>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Security Recommendations</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-green-800 dark:text-green-300 mb-2">Immediate Actions:</h5>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• Monitor affected systems for suspicious activity</li>
                      <li>• Review and update security policies</li>
                      <li>• Implement additional monitoring controls</li>
                      <li>• Conduct security awareness training</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-green-800 dark:text-green-300 mb-2">Long-term Measures:</h5>
                    <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      <li>• Regular security assessments</li>
                      <li>• Update incident response procedures</li>
                      <li>• Enhance threat intelligence capabilities</li>
                      <li>• Strengthen access controls and monitoring</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Source Information */}
              <div className="bg-gray-50 dark:bg-slate-700 p-6 rounded-lg border border-gray-200 dark:border-slate-600">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">🔗</span>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">Source Information</h4>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Source Platform */}
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Source Platform:</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedIncident.source_platform || 'Multiple Sources'}
                    </p>
                  </div>
                  
                  {/* Source URL */}
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Original Report:</p>
                    {selectedIncident.source_url ? (
                      <div className="flex items-center gap-2">
                        <a
                          href={selectedIncident.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-sm break-all"
                        >
                          View Original Source
                        </a>
                        <a
                          href={selectedIncident.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-xs font-medium whitespace-nowrap"
                        >
                          🔗 Open
                        </a>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded border-l-4 border-yellow-400">
                        <p className="text-yellow-800 dark:text-yellow-300 text-sm font-medium">
                          📋 Internal Security Report
                        </p>
                        <p className="text-yellow-700 dark:text-yellow-400 text-xs mt-1">
                          This incident was detected through automated monitoring systems
                        </p>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Additional Source Details */}
                {(selectedIncident.source_platform || selectedIncident.source_url) && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-600">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      💡 This incident was detected and collected from {selectedIncident.source_platform || 'multiple cybersecurity sources'} 
                      {selectedIncident.source_url ? ' with original source documentation available' : ' through automated monitoring systems'}.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
