import React, { useState, useEffect } from 'react';
import { getDashboardData, getIncidentStats } from '../services/api';
import StatCard from '../components/StatCard';
import IncidentCard from '../components/IncidentCard';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [stats, setStats] = useState(null);
  const [darkWebStats, setDarkWebStats] = useState(null);
  const [darkWebThreats, setDarkWebThreats] = useState([]);
  const [loading, setLoading] = useState(true);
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
      const [dashResponse, statsResponse, darkWebStatsResponse, darkWebDashResponse] = await Promise.all([
        getDashboardData(timeRange),
        getIncidentStats(),
        axios.get(`${API_URL}/darkweb/stats?days=${timeRange}`),
        axios.get(`${API_URL}/darkweb/dashboard`)
      ]);
      setDashboardData(dashResponse.data);
      setStats(statsResponse.data);
      setDarkWebStats(darkWebStatsResponse.data);
      setDarkWebThreats(darkWebDashResponse.data.critical_alerts || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h2>
            <div className="flex items-center space-x-2 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full border border-green-200 dark:border-green-700">
              <div className="w-2 h-2 bg-green-500 dark:bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-green-700 dark:text-green-300">Live</span>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time cyber incident monitoring for Indian Cyber Space</p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Auto-refreshes every 60 seconds</p>
        </div>
        <div className="flex space-x-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setTimeRange(days)}
              className={`px-4 py-2 rounded-lg font-medium ${
                timeRange === days
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {days} Days
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
          title="Dark Web Threats"
          value={darkWebStats?.total_threats || 0}
          icon="🕵️"
          color="purple"
        />
        <StatCard
          title="Active Platforms"
          value={stats?.by_sector ? Object.keys(stats.by_sector).length : 0}
          icon="🌐"
          color="green"
        />
        <StatCard
          title="Sectors Affected"
          value={stats?.by_sector ? Object.keys(stats.by_sector).length : 0}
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

        {/* APT Groups */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Top APT Groups</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData?.top_apt_groups || []} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="apt_group" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dark Web Intelligence Section */}
      {darkWebThreats.length > 0 && (
        <div className="bg-gradient-to-br from-purple-900 to-indigo-900 dark:from-purple-950 dark:to-indigo-950 rounded-lg shadow-2xl p-6 border-2 border-purple-500">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <span className="text-3xl">🕵️</span>
              <div>
                <h3 className="text-xl font-bold text-white">Dark Web Intelligence</h3>
                <p className="text-purple-200 text-sm">Critical threats detected from dark web monitoring</p>
              </div>
            </div>
            <a
              href="/darkweb"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              View All →
            </a>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl font-bold text-red-400">{darkWebStats?.critical_threats || 0}</div>
              <div className="text-purple-200 text-sm mt-1">Critical Alerts</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl font-bold text-orange-400">{darkWebStats?.high_severity_threats || 0}</div>
              <div className="text-purple-200 text-sm mt-1">High Severity</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="text-3xl font-bold text-green-400">{darkWebStats?.verified_threats || 0}</div>
              <div className="text-purple-200 text-sm mt-1">Verified Threats</div>
            </div>
          </div>

          <div className="space-y-3">
            {darkWebThreats.slice(0, 3).map((threat) => (
              <div key={threat.id} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-red-500/20 border border-red-500 text-red-300 rounded text-xs font-bold">
                        CRITICAL
                      </span>
                      <span className="text-purple-300 text-xs">{threat.source_type}</span>
                    </div>
                    <h4 className="text-white font-semibold mb-1">{threat.title}</h4>
                    <p className="text-purple-200 text-sm line-clamp-2">{threat.description}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-purple-300">
                      <span>🎯 {threat.target_sector}</span>
                      <span>📊 Risk: {threat.risk_score}/10</span>
                      <span>⚡ {threat.urgency_level}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Critical Incidents */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent High-Severity Incidents</h3>
        <div className="space-y-4">
          {dashboardData?.recent_critical?.length > 0 ? (
            dashboardData.recent_critical.map((incident) => (
              <IncidentCard key={incident.id} incident={incident} />
            ))
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No recent high-severity incidents</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
