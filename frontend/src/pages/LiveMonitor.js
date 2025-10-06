import React, { useState, useEffect } from 'react';
import axios from 'axios';
import IncidentCard from '../components/IncidentCard';
import { formatISTTime, getISTTime } from '../utils/timeUtils';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const LiveMonitor = () => {
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    fetchLiveData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchLiveData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchLiveData = async () => {
    try {
      const [incidentsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/realtime/incidents`),
        axios.get(`${API_URL}/realtime/stats/live`)
      ]);
      
      setIncidents(incidentsRes.data.incidents);
      setStats(statsRes.data);
      setLastUpdate(getISTTime());
      setLoading(false);
    } catch (error) {
      console.error('Error fetching live data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading live data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      {/* Header with Live Indicator */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Live Monitor</h2>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">Live</span>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time cyber incident tracking</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Last updated: {formatISTTime(lastUpdate, 'time')} IST
          </p>
        </div>
        <button
          onClick={fetchLiveData}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          🔄 Refresh Now
        </button>
      </div>

      {/* Live Stats */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 sm:p-6 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Last Hour</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.last_hour}</p>
              </div>
              <div className="text-3xl">⚡</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Last 24 Hours</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.last_24_hours}</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Active Incidents</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.active_incidents}</p>
              </div>
              <div className="text-3xl">🟢</div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Critical (24h)</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.critical_24h}</p>
              </div>
              <div className="text-3xl">🚨</div>
            </div>
          </div>
        </div>
      )}

      {/* State-wise Activity */}
      {stats && stats.by_state && Object.keys(stats.by_state).length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700 w-full max-w-full overflow-hidden">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Activity by State (Last 24h)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {Object.entries(stats.by_state).map(([state, count]) => (
              <div key={state} className="border border-gray-200 dark:border-slate-700 rounded-lg p-3 bg-gray-50 dark:bg-slate-700/50">
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{state}</p>
                <p className="text-xl font-bold text-primary-600 dark:text-primary-400">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Incidents Feed */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Live Incidents Feed ({incidents.length})
          </h3>
          <span className="text-xs text-gray-500 dark:text-gray-400">Auto-refreshes every 30 seconds</span>
        </div>
        
        {incidents.length > 0 ? (
          <div className="space-y-4 max-h-[600px] overflow-y-auto overflow-x-hidden">
            {incidents.map((incident) => (
              <div key={incident.id} className="relative">
                <div className="absolute -left-2 top-4 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <IncidentCard incident={incident} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No active incidents in the last 24 hours
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveMonitor;
