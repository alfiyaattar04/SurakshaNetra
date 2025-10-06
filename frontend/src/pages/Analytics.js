import React, { useState, useEffect } from 'react';
import { getSectorAnalysis, getAPTAnalysis, getTrends } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const Analytics = () => {
  const [sectorData, setSectorData] = useState([]);
  const [aptData, setAptData] = useState([]);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    
    // Auto-refresh every 2 minutes
    const interval = setInterval(() => {
      fetchAnalytics();
    }, 120000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [sectorResponse, aptResponse, trendsResponse] = await Promise.all([
        getSectorAnalysis(),
        getAPTAnalysis(),
        getTrends()
      ]);
      setSectorData(sectorResponse.data);
      setAptData(aptResponse.data);
      setTrends(trendsResponse.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Analytics & Insights</h2>
          <p className="text-gray-600 mt-1">Deep dive into cyber incident patterns and trends</p>
          <p className="text-xs text-gray-500 mt-1">Auto-refreshes every 2 minutes</p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          🔄 Refresh Data
        </button>
      </div>

      {/* Trends Overview */}
      {trends && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Current Period</h3>
            <p className="text-3xl font-bold text-gray-900">{trends.overall_trend.current_period}</p>
            <p className="text-sm text-gray-500 mt-1">Last 30 days</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Previous Period</h3>
            <p className="text-3xl font-bold text-gray-900">{trends.overall_trend.previous_period}</p>
            <p className="text-sm text-gray-500 mt-1">30-60 days ago</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 mb-2">Trend</h3>
            <p className={`text-3xl font-bold ${trends.overall_trend.change_percent > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {trends.overall_trend.change_percent > 0 ? '↑' : '↓'} {Math.abs(trends.overall_trend.change_percent)}%
            </p>
            <p className="text-sm text-gray-500 mt-1">Change rate</p>
          </div>
        </div>
      )}

      {/* Sector Analysis */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Sector-wise Incident Analysis</h3>
        {sectorData && sectorData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={sectorData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="sector" angle={-45} textAnchor="end" height={120} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_incidents" fill="#3b82f6" name="Total Incidents" />
              <Bar dataKey="critical_incidents" fill="#ef4444" name="Critical" />
              <Bar dataKey="high_incidents" fill="#f97316" name="High" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No sector data available yet.</p>
            <p className="text-sm mt-2">Data will appear after incidents are collected.</p>
          </div>
        )}
      </div>

      {/* APT Groups Analysis */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">APT Group Activity</h3>
        {aptData && aptData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  APT Group
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Incidents
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sectors Targeted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Threat Level
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {aptData.map((apt, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{apt.apt_group}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{apt.total_incidents}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{apt.sectors_targeted}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      apt.total_incidents > 10 ? 'bg-red-100 text-red-800' :
                      apt.total_incidents > 5 ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {apt.total_incidents > 10 ? 'High' : apt.total_incidents > 5 ? 'Medium' : 'Low'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>No APT group activity detected yet.</p>
            <p className="text-sm mt-2">APT incidents will be tracked as they are identified.</p>
          </div>
        )}
      </div>

      {/* Severity Trends */}
      {trends && trends.severity_trends && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Severity Trends (30-day comparison)</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(trends.severity_trends).map(([severity, data]) => (
              <div key={severity} className="border border-gray-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-600 capitalize mb-2">{severity}</h4>
                <p className="text-2xl font-bold text-gray-900">{data.current}</p>
                <p className={`text-sm mt-1 ${data.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {data.change > 0 ? '↑' : '↓'} {Math.abs(data.change)} from previous period
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
