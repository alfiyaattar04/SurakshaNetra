import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Reports = () => {
  const [reportType, setReportType] = useState('table');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [recentThreats, setRecentThreats] = useState([]);
  const [threatsLoading, setThreatsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');

  useEffect(() => {
    fetchReport();
    fetchRecentThreats();
  }, [reportType]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let endpoint = '';
      switch (reportType) {
        case 'executive':
          endpoint = '/reports/executive-summary?days=7';
          break;
        case 'daily':
          endpoint = '/reports/daily';
          break;
        case 'weekly':
          endpoint = '/reports/weekly';
          break;
        default:
          endpoint = '/reports/executive-summary';
      }
      
      const response = await axios.get(`${API_URL}${endpoint}`);
      setReport(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIncidentReport = async (incidentId) => {
    try {
      const response = await axios.get(`${API_URL}/reports/incident/${incidentId}`);
      setSelectedIncident(response.data.report);
    } catch (error) {
      console.error('Error fetching incident report:', error);
    }
  };

  const fetchRecentThreats = async () => {
    setThreatsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/incidents/`, {
        params: { per_page: 20, days: 30 }
      });
      setRecentThreats(response.data.incidents || []);
    } catch (error) {
      console.error('Error fetching recent threats:', error);
    } finally {
      setThreatsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-100 border-red-500 text-red-800',
      high: 'bg-orange-100 border-orange-500 text-orange-800',
      medium: 'bg-yellow-100 border-yellow-500 text-yellow-800',
      low: 'bg-green-100 border-green-500 text-green-800',
    };
    return colors[severity?.toLowerCase()] || 'bg-gray-100 border-gray-500 text-gray-800';
  };

  const renderExecutiveSummary = () => {
    if (!report || !report.status || !report.key_metrics) {
      return (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No executive summary data available
        </div>
      );
    }

    return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Status Banner */}
      <div className={`p-6 rounded-lg border-l-4 ${
        report.status.level === 'CRITICAL' ? 'bg-red-50 border-red-500' :
        report.status.level === 'ELEVATED' ? 'bg-orange-50 border-orange-500' :
        report.status.level === 'MODERATE' ? 'bg-yellow-50 border-yellow-500' :
        'bg-green-50 border-green-500'
      }`}>
        <h3 className="text-xl font-bold mb-2">{report.status.message}</h3>
        <p className="text-sm">Period: {report.period}</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">Total Incidents</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{report.key_metrics.total_incidents}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">Critical</p>
          <p className="text-3xl font-bold text-red-600 dark:text-red-400">{report.key_metrics.critical_incidents}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">High Severity</p>
          <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{report.key_metrics.high_severity}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">Active Threats</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{report.key_metrics.active_threats}</p>
        </div>
      </div>

      {/* Top Affected Sectors */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Affected Sectors</h3>
        <div className="space-y-2">
          {Object.entries(report.top_affected_sectors).map(([sector, count]) => (
            <div key={sector} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-700/50 rounded">
              <span className="font-medium text-gray-900 dark:text-white">{sector}</span>
              <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-full text-sm font-semibold border border-primary-200 dark:border-primary-700">
                {count} incidents
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top 3 Threats */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">🚨 Top 3 Critical Threats</h3>
        <div className="space-y-4">
          {report.top_3_threats.map((threat, index) => (
            <div key={index} className="border-l-4 border-red-500 dark:border-red-400 p-4 bg-red-50 dark:bg-red-900/20 rounded">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900 dark:text-white">{threat.title}</h4>
                  <div className="mt-2 flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <span className={`px-2 py-1 rounded ${getSeverityColor(threat.severity)}`}>
                      {threat.severity?.toUpperCase()}
                    </span>
                    <span>📁 {threat.sector}</span>
                    <span>📍 {threat.location}</span>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">{threat.threat_level.score}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Threat Score</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">📋 Recommended Actions</h3>
        <ul className="space-y-2">
          {report.recommendations.map((rec, index) => (
            <li key={index} className="flex items-start space-x-2">
              <span className="text-primary-600 dark:text-primary-400 font-bold">•</span>
              <span className="text-gray-700 dark:text-gray-300">{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
    );
  };

  const renderDailyReport = () => {
    if (!report) return null;

    return (
      <div className="space-y-6 w-full max-w-full overflow-x-hidden">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow dark:shadow-slate-900/50 border border-gray-100 dark:border-slate-700">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{report.title || 'Daily Report'}</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{report.date || report.period || 'Today'}</p>
          <p className="text-lg text-gray-700 dark:text-gray-300">{report.summary || 'No summary available'}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-3xl font-bold">{report.total_incidents || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Critical</p>
            <p className="text-3xl font-bold text-red-600">
              {report.breakdown?.by_severity?.critical || 0}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">High</p>
            <p className="text-3xl font-bold text-orange-600">
              {report.breakdown?.by_severity?.high || 0}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Medium</p>
            <p className="text-3xl font-bold text-yellow-600">
              {report.breakdown?.by_severity?.medium || 0}
            </p>
          </div>
        </div>

        {/* Sector Breakdown */}
        {report.breakdown?.by_sector && Object.keys(report.breakdown.by_sector).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">📊 Incidents by Sector</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(report.breakdown.by_sector).map(([sector, count]) => (
                <div key={sector} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="font-medium">{sector}</span>
                  <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Threats */}
        {report.top_threats && report.top_threats.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">🚨 Top Threats</h3>
            <div className="space-y-4">
              {report.top_threats.map((threat, index) => (
                <div key={index} className="border-l-4 border-primary-500 p-4 bg-gray-50 rounded">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{threat.title}</h4>
                      <p className="text-sm text-gray-600 mt-2">
                        {threat.quick_facts?.['What Happened'] || 'No description available'}
                      </p>
                      <div className="mt-2 flex items-center space-x-4 text-sm">
                        <span>{threat.severity_badge}</span>
                        <span>📍 {threat.quick_facts?.['Where'] || 'Unknown'}</span>
                        <span>⏰ {threat.quick_facts?.['When'] || 'Unknown'}</span>
                      </div>
                    </div>
                    {threat.threat_level && (
                      <div className="ml-4 text-center">
                        <div className="text-2xl font-bold text-red-600">{threat.threat_level.score}</div>
                        <div className="text-xs text-gray-500">Threat Score</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {report.recommendations && report.recommendations.length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">📋 Recommended Actions</h3>
            <ul className="space-y-2">
              {report.recommendations.map((rec, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-primary-600 font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Daily Breakdown for Weekly Report */}
        {report.daily_breakdown && Object.keys(report.daily_breakdown).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">📅 Daily Breakdown</h3>
            <div className="space-y-2">
              {Object.entries(report.daily_breakdown).sort().reverse().map(([date, data]) => (
                <div key={date} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <span className="font-medium">{new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-gray-600">Total: <strong>{data.total}</strong></span>
                    <span className="text-red-600">Critical: <strong>{data.critical}</strong></span>
                    <span className="text-orange-600">High: <strong>{data.high}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">📊 Reports & Analysis</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">Comprehensive incident reports and recent threats</p>
        </div>
        <button
          onClick={() => { fetchReport(); fetchRecentThreats(); }}
          className="px-4 py-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors shadow-md"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Report Type Selector */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-3 sm:p-4 border border-gray-100 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          {[
            { id: 'executive', label: '📊 Executive Summary', desc: '7-day overview' },
            { id: 'daily', label: '📅 Daily Report', desc: 'Today\'s incidents' },
            { id: 'weekly', label: '📈 Weekly Report', desc: 'Last 7 days' }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setReportType(type.id)}
              className={`flex-1 p-4 rounded-lg text-left transition-all ${
                reportType === type.id
                  ? 'bg-primary-600 dark:bg-primary-500 text-white shadow-md'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600'
              }`}
            >
              <div className="font-semibold">{type.label}</div>
              <div className={`text-sm ${reportType === type.id ? 'text-primary-100 dark:text-primary-200' : 'text-gray-500 dark:text-gray-400'}`}>
                {type.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Report Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500 dark:text-gray-400">Loading report...</div>
        </div>
      ) : report ? (
        <div>
          {reportType === 'executive' && renderExecutiveSummary()}
          {reportType === 'daily' && renderDailyReport()}
          {reportType === 'weekly' && renderDailyReport()}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No report data available
        </div>
      )}

      {/* Recent Cyber Threats Section */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 sm:p-6 border border-gray-100 dark:border-slate-700">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">📰 Recent Cyber Threats (Last 30 Days)</h3>
        
        {threatsLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500 dark:text-gray-400">Loading recent threats...</div>
          </div>
        ) : recentThreats.length > 0 ? (
          <div className="space-y-3">
            {recentThreats.map((threat) => (
              <div
                key={threat.id}
                className="border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900 dark:text-white">{threat.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        getSeverityColor(threat.severity)
                      }`}>
                        {threat.severity?.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{threat.description}</p>
                    
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                      {threat.sector && <span>🏢 {threat.sector}</span>}
                      {threat.incident_type && <span>⚠️ {threat.incident_type}</span>}
                      {threat.apt_group && <span>👥 {threat.apt_group}</span>}
                      {threat.affected_region && <span>📍 {threat.affected_region}</span>}
                      <span>📅 {formatDate(threat.created_at)}</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => fetchIncidentReport(threat.id)}
                    className="ml-4 px-3 py-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded hover:bg-primary-200 dark:hover:bg-primary-900/50 text-sm transition-colors border border-primary-200 dark:border-primary-700"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No recent threats found
          </div>
        )}
      </div>

      {/* Incident Detail Modal */}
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
            <div className="p-6 space-y-6">
              {/* Title and Severity */}
              <div className="border-b border-gray-200 dark:border-slate-700 pb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{selectedIncident.title}</h2>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{selectedIncident.severity_badge}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    selectedIncident.threat_level?.color === 'red' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    selectedIncident.threat_level?.color === 'orange' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                    selectedIncident.threat_level?.color === 'yellow' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}>
                    Threat Level: {selectedIncident.threat_level?.score}/10 - {selectedIncident.threat_level?.level}
                  </span>
                </div>
              </div>

              {/* Quick Facts */}
              <div className="bg-blue-50 dark:bg-slate-700 rounded-lg p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">📊 Quick Facts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedIncident.quick_facts && Object.entries(selectedIncident.quick_facts).map(([key, value]) => (
                    <div key={key} className="bg-white dark:bg-slate-800 rounded p-3">
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{key}</p>
                      <p className="text-gray-900 dark:text-white font-medium mt-1">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Details */}
              {selectedIncident.technical_details && (
                <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🔧 Technical Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(selectedIncident.technical_details).map(([key, value]) => (
                      <div key={key} className="flex justify-between items-center">
                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{key}:</span>
                        <span className="text-gray-900 dark:text-white font-medium">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Threat Actor */}
              {selectedIncident.threat_actor && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-red-900 dark:text-red-200 mb-2">👥 Threat Actor</h3>
                  <p className="font-bold text-red-800 dark:text-red-300">{selectedIncident.threat_actor.name}</p>
                  <p className="text-sm text-red-700 dark:text-red-400 mt-1">{selectedIncident.threat_actor.description}</p>
                </div>
              )}

              {/* Recommended Actions */}
              {selectedIncident.recommended_actions && selectedIncident.recommended_actions.length > 0 && (
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">✅ Recommended Actions</h3>
                  <ul className="space-y-2">
                    {selectedIncident.recommended_actions.map((action, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-green-600 dark:text-green-400 font-bold mt-1">•</span>
                        <span className="text-gray-800 dark:text-gray-200">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Impact Assessment */}
              {selectedIncident.quick_facts?.['Impact Level'] && (
                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">⚠️ Impact Assessment</h3>
                  <p className="text-lg font-semibold">{selectedIncident.quick_facts['Impact Level']}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selectedIncident.threat_level?.description}</p>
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
