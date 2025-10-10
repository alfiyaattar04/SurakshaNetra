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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {currentItems.length > 0 ? (
                  currentItems.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white font-medium">#{incident.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-white max-w-md">
                        <div className="font-medium line-clamp-2">{incident.title}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {incident.description || 'No description available'}
                        </div>
                        {incident.apt_group && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">👥 {incident.apt_group}</div>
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
                    <td colSpan="9" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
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

      {/* Detail Modal */}
      {selectedIncident && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedIncident(null)}
        >
          <div 
            className="bg-white dark:bg-slate-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">📋 Incident Details</h3>
              <button
                onClick={() => setSelectedIncident(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedIncident.title}</h2>
                <span className={`px-3 py-1 rounded text-sm font-semibold border ${getSeverityColor(selectedIncident.severity)}`}>
                  {selectedIncident.severity?.toUpperCase()}
                </span>
              </div>

              {/* Location Section - Prominent */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-l-4 border-blue-500">
                <div className="flex items-start gap-2">
                  <span className="text-2xl">📍</span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Location</h4>
                    {(() => {
                      // Debug: Log the incident data
                      console.log('Selected Incident Location Data:', {
                        city: selectedIncident.city,
                        state: selectedIncident.state,
                        country: selectedIncident.country,
                        affected_region: selectedIncident.affected_region
                      });
                      
                      if (selectedIncident.city) {
                        return (
                          <>
                            <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{selectedIncident.city}</p>
                            {selectedIncident.state && (
                              <p className="text-md text-gray-700 dark:text-gray-300">{selectedIncident.state}, India</p>
                            )}
                          </>
                        );
                      } else if (selectedIncident.state) {
                        return <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{selectedIncident.state}, India</p>;
                      } else if (selectedIncident.affected_region) {
                        return <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{selectedIncident.affected_region}</p>;
                      } else if (selectedIncident.country) {
                        return <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{selectedIncident.country}</p>;
                      } else {
                        return <p className="text-gray-500 dark:text-gray-400">Location not specified</p>;
                      }
                    })()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-slate-700 p-4 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Sector</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedIncident.sector || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Type</p>
                  <p className="font-medium text-gray-900 dark:text-white">{selectedIncident.incident_type || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Date</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedIncident.created_at)}</p>
                </div>
                {selectedIncident.apt_group && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">APT Group</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedIncident.apt_group}</p>
                  </div>
                )}
              </div>

              {selectedIncident.description && (
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h4>
                  <p className="text-gray-700 dark:text-gray-300">{selectedIncident.description}</p>
                </div>
              )}

              {selectedIncident.source_url && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">🔗 Source</h4>
                  <a
                    href={selectedIncident.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 dark:text-primary-400 hover:underline break-all"
                  >
                    {selectedIncident.source_url}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
