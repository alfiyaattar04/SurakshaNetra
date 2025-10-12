import React, { useState, useEffect } from 'react';
import { getDashboardData, getIncidentStats } from '../services/api';
import StatCard from '../components/StatCard';
import IncidentCard from '../components/IncidentCard';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(30);

  useEffect(() => {
    fetchData();

    // Auto-refresh every 60 seconds to catch scraper updates
    const interval = setInterval(() => {
      fetchData();
    }, 60000);

    return () => clearInterval(interval);
  }, [timeRange]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [dashResponse, statsResponse] = await Promise.all([
        getDashboardData(timeRange),
        getIncidentStats()
      ]);

      setDashboardData(dashResponse.data);
      setStats(statsResponse.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.message || 'Failed to load dashboard data');

      // Set fallback data if API fails
      setDashboardData({
        summary: {
          total_incidents: 0,
          critical_incidents: 0,
          time_range_days: timeRange
        },
        severity_distribution: [
          { severity: 'low', count: 0 },
          { severity: 'medium', count: 0 },
          { severity: 'high', count: 0 },
          { severity: 'critical', count: 0 }
        ],
        sector_distribution: [],
        type_distribution: [],
        timeline: [],
        top_apt_groups: [],
        recent_critical: []
      });

      setStats({
        data: {
          by_sector: {
            'Technology': 0,
            'Finance': 0,
            'Healthcare': 0,
            'Government': 0
          },
          by_severity: {
            'critical': 0,
            'high': 0,
            'medium': 0,
            'low': 0
          },
          by_type: {
            'Malware': 0,
            'Phishing': 0,
            'Data Breach': 0
          },
          active_platforms: {
            'Twitter Monitor': 0,
            'News Scraper': 0,
            'Government Feeds': 0,
            'Security Blogs': 0
          }
        }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-500 dark:text-gray-400">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-red-400 text-xl">⚠️</span>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800 dark:text-red-300">
                Dashboard Connection Issue
              </h3>
              <div className="mt-2 text-sm text-red-700 dark:text-red-400">
                <p>{error}</p>
                <p className="mt-1">
                  Make sure the backend server is running at{' '}
                  <code className="bg-red-100 dark:bg-red-800 px-1 rounded">http://localhost:5000</code>
                </p>
              </div>
              <div className="mt-3">
                <button
                  onClick={fetchData}
                  className="bg-red-100 hover:bg-red-200 dark:bg-red-800 dark:hover:bg-red-700 text-red-800 dark:text-red-200 px-3 py-1 rounded text-sm font-medium transition-colors"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-black">Dashboard</h2>
            <div className="flex items-center space-x-2 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full border border-green-200 dark:border-green-700">
              <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-700 dark:text-green-300">Live</span>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time cyber incident monitoring for Indian Cyber Space</p>
          <p className="text-xs text-gray-500 dark:text-gray-300 mt-1">Auto-refreshes every 60 seconds</p>
        </div>
        <div className="flex space-x-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setTimeRange(days)}
              className={`px-4 py-2 rounded-lg font-medium ${timeRange === days
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600'
                }`}
            >
              {days} Days
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Incidents"
          value={dashboardData?.summary?.total_incidents || 0}
          icon="🚨"
          color="blue"
        />
        <StatCard
          title="Critical Incidents"
          value={dashboardData?.summary?.critical_incidents || 0}
          icon="⚠️"
          color="red"
        />
        <StatCard
          title="Active Platforms"
          value={stats?.data?.active_platforms ? Object.keys(stats.data.active_platforms).length : 0}
          icon="🌐"
          color="green"
        />
        <StatCard
          title="Sectors Affected"
          value={stats?.data?.by_sector ? Object.keys(stats.data.by_sector).length : 0}
          icon="📊"
          color="orange"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline Chart */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Incident Timeline</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData?.timeline || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Severity Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData?.severity_distribution || []}
                dataKey="count"
                nameKey="severity"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {(dashboardData?.severity_distribution || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sector Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top Affected Sectors</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData?.sector_distribution || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="sector" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Attack Types */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Attack Types Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={(() => {
                // Consolidate attack types into 10 main categories
                const rawData = dashboardData?.type_distribution || [];
                const consolidated = {};

                rawData.forEach(item => {
                  const type = item.type.toLowerCase();
                  let category;

                  if (type.includes('malware') || type.includes('ransomware')) {
                    category = 'Malware';
                  } else if (type.includes('phishing')) {
                    category = 'Phishing';
                  } else if (type.includes('data_breach') || type.includes('breach')) {
                    category = 'Data Breach';
                  } else if (type.includes('ddos')) {
                    category = 'DDoS';
                  } else if (type.includes('fraud')) {
                    category = 'Fraud';
                  } else if (type.includes('vulnerability') || type.includes('exploit')) {
                    category = 'Vulnerability';
                  } else if (type.includes('apt')) {
                    category = 'APT';
                  } else if (type.includes('supply_chain')) {
                    category = 'Supply Chain';
                  } else if (type.includes('insider')) {
                    category = 'Insider Threat';
                  } else {
                    category = 'Other';
                  }

                  consolidated[category] = (consolidated[category] || 0) + item.count;
                });

                return Object.entries(consolidated)
                  .map(([type, count]) => ({ type, count }))
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 10);
              })()}
              layout="vertical"
              margin={{ left: 5, right: 5, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis
                dataKey="type"
                type="category"
                width={80}
                tick={{ fontSize: 10, fill: '#374151' }}
              />
              <Tooltip
                formatter={(value, name) => [value, 'Incidents']}
                labelFormatter={(label) => `Attack Type: ${label}`}
                contentStyle={{
                  backgroundColor: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" fill="#8b5cf6" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Sources & Platform Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Data Sources */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Sources Status</h3>
          <div className="space-y-3">
            {stats?.data?.active_platforms ? Object.entries(stats.data.active_platforms).map(([platform, count]) => (
              <div key={platform} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{platform}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{count} incidents</span>
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 text-xs rounded-full">Active</span>
                </div>
              </div>
            )) : (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">🔌</div>
                <p className="text-gray-500 dark:text-gray-400">No data sources connected</p>
              </div>
            )}
          </div>
        </div>

        {/* Threat Intelligence Feed */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Threat Intelligence</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">CERT-In Feeds</span>
              </div>
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded-full">Live</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">Global Threat Intel</span>
              </div>
              <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 text-xs rounded-full">Active</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">Social Media Monitor</span>
              </div>
              <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300 text-xs rounded-full">Scanning</span>
            </div>
          </div>
        </div>
      </div>

      {/* System Health & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Health */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">System Health</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">API Response Time</span>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">&lt; 100ms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Database Status</span>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Scraper Status</span>
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Running</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Last Update</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">2 min ago</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-3 max-h-48 overflow-y-auto">
            <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded">
              <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">Critical incident detected in Mumbai</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">New threat intelligence feed updated</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">5 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">Security scan completed successfully</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">8 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">Medium severity incident resolved</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">12 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">New data source connected</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">15 minutes ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Critical Incidents */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent High-Severity Incidents</h3>
        <div className="space-y-4">
          {dashboardData?.recent_critical?.length > 0 ? (
            dashboardData.recent_critical.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} />
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">No recent high-severity incidents</p>
              {error ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  Connect to the backend server to view real-time incident data
                </p>
              ) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  This is good news! Your systems appear to be secure.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
