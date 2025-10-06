import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const DarkWebMonitor = () => {
  const [threats, setThreats] = useState([]);
  const [stats, setStats] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedThreat, setSelectedThreat] = useState(null);
  const [filter, setFilter] = useState({
    severity: 'all',
    category: 'all',
    days: 30
  });

  useEffect(() => {
    fetchDashboard();
    fetchStats();
    fetchThreats();
  }, [filter]);

  const fetchDashboard = async () => {
    try {
      const response = await axios.get(`${API_URL}/darkweb/dashboard`);
      setDashboard(response.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/darkweb/stats`, {
        params: { days: filter.days }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchThreats = async () => {
    setLoading(true);
    try {
      const params = { days: filter.days };
      if (filter.severity !== 'all') params.severity = filter.severity;
      if (filter.category !== 'all') params.category = filter.category;

      const response = await axios.get(`${API_URL}/darkweb/threats`, { params });
      setThreats(response.data.threats || []);
    } catch (error) {
      console.error('Error fetching threats:', error);
    } finally {
      setLoading(false);
    }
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

  const getRiskColor = (score) => {
    if (score >= 8) return 'text-red-600 font-bold';
    if (score >= 6) return 'text-orange-600 font-bold';
    if (score >= 4) return 'text-yellow-600 font-bold';
    return 'text-green-600 font-bold';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSourceIcon = (sourceType) => {
    const icons = {
      forum: '💬',
      marketplace: '🛒',
      paste: '📋',
      leak_site: '💾',
      telegram: '📱',
    };
    return icons[sourceType] || '🌐';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      data_leak: '💧',
      credential_dump: '🔑',
      malware: '🦠',
      ransomware: '🔒',
      exploit: '⚡',
      source_code_leak: '💻',
      initial_access: '🚪',
    };
    return icons[category] || '⚠️';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">🕵️ Dark Web Monitoring</h2>
          <p className="text-gray-600 mt-1">
            Real-time intelligence from dark web sources (via safe clearnet aggregators)
          </p>
        </div>
        <button
          onClick={() => { fetchDashboard(); fetchStats(); fetchThreats(); }}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Security Notice */}
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
        <div className="flex items-start">
          <span className="text-2xl mr-3">🛡️</span>
          <div>
            <h3 className="font-bold text-blue-900">Safe Monitoring</h3>
            <p className="text-sm text-blue-800">
              This system monitors dark web threats through legitimate clearnet sources and threat intelligence feeds.
              No direct Tor network access is used, ensuring complete safety and compliance.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Total Threats</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total_threats}</p>
            <p className="text-xs text-gray-500 mt-1">{stats.period}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Critical Alerts</p>
            <p className="text-3xl font-bold text-red-600">{stats.critical_threats}</p>
            <p className="text-xs text-gray-500 mt-1">Immediate attention</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Active Threats</p>
            <p className="text-3xl font-bold text-orange-600">{stats.active_threats}</p>
            <p className="text-xs text-gray-500 mt-1">Currently monitored</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-sm text-gray-600">Verified</p>
            <p className="text-3xl font-bold text-green-600">{stats.verified_threats}</p>
            <p className="text-xs text-gray-500 mt-1">Confirmed threats</p>
          </div>
        </div>
      )}

      {/* Critical Alerts Section */}
      {dashboard && dashboard.critical_alerts && dashboard.critical_alerts.length > 0 && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
          <h3 className="text-xl font-bold text-red-900 mb-4">🚨 Critical Alerts</h3>
          <div className="space-y-3">
            {dashboard.critical_alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white border-l-4 border-red-600 p-4 rounded cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedThreat(alert)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">{getCategoryIcon(alert.threat_category)}</span>
                      <h4 className="font-bold text-gray-900">{alert.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>{getSourceIcon(alert.source_type)} {alert.source_name}</span>
                      <span>🎯 {alert.target_sector}</span>
                      <span>📅 {formatDate(alert.posted_date)}</span>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className={`text-2xl font-bold ${getRiskColor(alert.risk_score)}`}>
                      {alert.risk_score?.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">Risk Score</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Severity:</label>
            <select
              value={filter.severity}
              onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">All</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Category:</label>
            <select
              value={filter.category}
              onChange={(e) => setFilter({ ...filter, category: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">All</option>
              <option value="data_leak">Data Leak</option>
              <option value="credential_dump">Credentials</option>
              <option value="ransomware">Ransomware</option>
              <option value="malware">Malware</option>
              <option value="exploit">Exploit</option>
              <option value="source_code_leak">Source Code</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Time Range:</label>
            <select
              value={filter.days}
              onChange={(e) => setFilter({ ...filter, days: parseInt(e.target.value) })}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Threats List */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">🔍 Detected Threats</h3>
        
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="text-gray-500">Loading threats...</div>
          </div>
        ) : threats.length > 0 ? (
          <div className="space-y-4">
            {threats.map((threat) => (
              <div
                key={threat.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => setSelectedThreat(threat)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">{getCategoryIcon(threat.threat_category)}</span>
                      <h4 className="text-lg font-semibold text-gray-900">{threat.title}</h4>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${getSeverityColor(threat.severity)}`}>
                        {threat.severity?.toUpperCase()}
                      </span>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-3">{threat.description}</p>
                    
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                      <span>{getSourceIcon(threat.source_type)} {threat.source_name}</span>
                      <span>🎯 {threat.target_sector}</span>
                      {threat.leaked_data_type && <span>📊 {threat.leaked_data_type}</span>}
                      {threat.affected_records_count && (
                        <span>📈 {threat.affected_records_count.toLocaleString()} records</span>
                      )}
                      <span>📅 {formatDate(threat.posted_date)}</span>
                    </div>
                  </div>
                  
                  <div className="ml-4 text-right">
                    <div className={`text-2xl font-bold ${getRiskColor(threat.risk_score)}`}>
                      {threat.risk_score?.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">Risk</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {threat.credibility_score?.toFixed(1)}/10
                    </div>
                    <div className="text-xs text-gray-500">Credibility</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            No threats found for the selected filters
          </div>
        )}
      </div>

      {/* Threat Categories Breakdown */}
      {stats && stats.category_breakdown && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Threat Categories</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(stats.category_breakdown).map(([category, count]) => (
              <div key={category} className="bg-gray-50 p-4 rounded-lg">
                <div className="text-2xl mb-2">{getCategoryIcon(category)}</div>
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600 capitalize">
                  {category.replace(/_/g, ' ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Threat Detail Modal */}
      {selectedThreat && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedThreat(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 p-6 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                🔍 Threat Details
              </h3>
              <button
                onClick={() => setSelectedThreat(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Title and Severity */}
              <div className="border-b border-gray-200 dark:border-slate-700 pb-4">
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex-1">
                    {selectedThreat.title}
                  </h2>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getSeverityColor(selectedThreat.severity)}`}>
                    {selectedThreat.severity?.toUpperCase()}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300">{selectedThreat.description}</p>
              </div>

              {/* Risk Assessment */}
              <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-lg p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">⚠️ Risk Assessment</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Risk Score</p>
                    <p className={`text-3xl font-bold ${getRiskColor(selectedThreat.risk_score)}`}>
                      {selectedThreat.risk_score?.toFixed(1)}/10
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Credibility</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {selectedThreat.credibility_score?.toFixed(1)}/10
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Urgency</p>
                    <p className="text-xl font-bold text-orange-600 uppercase">
                      {selectedThreat.urgency_level}
                    </p>
                  </div>
                </div>
              </div>

              {/* Source Information */}
              <div className="bg-blue-50 dark:bg-slate-700 rounded-lg p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🌐 Source Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Source Type</p>
                    <p className="text-gray-900 dark:text-white">
                      {getSourceIcon(selectedThreat.source_type)} {selectedThreat.source_type}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Source Name</p>
                    <p className="text-gray-900 dark:text-white">{selectedThreat.source_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Posted Date</p>
                    <p className="text-gray-900 dark:text-white">{formatDate(selectedThreat.posted_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Discovered</p>
                    <p className="text-gray-900 dark:text-white">{formatDate(selectedThreat.discovered_date)}</p>
                  </div>
                </div>
              </div>

              {/* Target Information */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">🎯 Target Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Sector</p>
                    <p className="text-gray-900 dark:text-white">{selectedThreat.target_sector}</p>
                  </div>
                  {selectedThreat.target_organization && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Organization</p>
                      <p className="text-gray-900 dark:text-white">{selectedThreat.target_organization}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Country</p>
                    <p className="text-gray-900 dark:text-white">{selectedThreat.target_country}</p>
                  </div>
                  {selectedThreat.threat_category && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Threat Category</p>
                      <p className="text-gray-900 dark:text-white">
                        {getCategoryIcon(selectedThreat.threat_category)} {selectedThreat.threat_category}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Data Leak Details */}
              {selectedThreat.leaked_data_type && (
                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">💾 Leaked Data</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Data Type</p>
                      <p className="text-gray-900 dark:text-white">{selectedThreat.leaked_data_type}</p>
                    </div>
                    {selectedThreat.affected_records_count && (
                      <div>
                        <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Affected Records</p>
                        <p className="text-gray-900 dark:text-white font-bold">
                          {selectedThreat.affected_records_count.toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Status */}
              <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                      {selectedThreat.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Monitoring Priority</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                      {selectedThreat.monitoring_priority}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Verified</p>
                    <p className="text-lg font-semibold">
                      {selectedThreat.is_verified ? '✅ Yes' : '⏳ Pending'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DarkWebMonitor;
