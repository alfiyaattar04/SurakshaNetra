import React, { useState, useEffect } from 'react';
import { getPlatforms, startScraping, getScraperStatus } from '../services/api';

const Platforms = () => {
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraperStatus, setScraperStatus] = useState(null);

  useEffect(() => {
    fetchPlatforms();
    fetchScraperStatus();
    
    // Set up periodic status refresh
    const statusInterval = setInterval(() => {
      fetchScraperStatus();
    }, 5000); // Refresh every 5 seconds
    
    return () => clearInterval(statusInterval);
  }, []);

  const fetchPlatforms = async () => {
    try {
      setLoading(true);
      const response = await getPlatforms();
      setPlatforms(response.data);
    } catch (error) {
      console.error('Error fetching platforms:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchScraperStatus = async () => {
    try {
      const response = await getScraperStatus();
      setScraperStatus(response.data);
    } catch (error) {
      console.error('Error fetching scraper status:', error);
    }
  };

  const handleStartScraping = async (platformId = null) => {
    try {
      const response = await startScraping(platformId);
      console.log('Scraping started:', response.data);
      
      // Immediately update status
      fetchScraperStatus();
      
      // Show success message
      if (platformId) {
        alert('✅ Scraping started successfully for selected platform!\n\n📊 Check the Scraper Status section for real-time updates.');
      } else {
        alert('✅ Scraping started for all active platforms!\n\n📊 Check the Scraper Status section for real-time updates.');
      }
      
      // Poll for status updates more frequently
      const pollInterval = setInterval(async () => {
        try {
          await fetchScraperStatus();
        } catch (error) {
          console.error('Error polling scraper status:', error);
        }
      }, 3000); // Check every 3 seconds
      
      // Stop polling after 2 minutes
      setTimeout(() => {
        clearInterval(pollInterval);
        console.log('Stopped polling scraper status');
      }, 120000);
      
    } catch (error) {
      console.error('Error starting scraper:', error);
      alert('❌ Failed to start scraping. Please check the backend connection and try again.');
    }
  };

  const getPlatformTypeColor = (type) => {
    const colors = {
      'cert_in': 'bg-blue-100 text-blue-800',
      'github': 'bg-purple-100 text-purple-800',
      'news': 'bg-green-100 text-green-800',
      'twitter': 'bg-sky-100 text-sky-800',
      'forum': 'bg-orange-100 text-orange-800',
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Data Sources & Platforms</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage platforms for cyber incident data collection</p>
        </div>
        <button
          onClick={() => handleStartScraping()}
          className="px-6 py-3 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 font-medium transition-colors"
        >
          🚀 Start All Scrapers
        </button>
      </div>

      {/* Enhanced Scraper Status */}
      {scraperStatus && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">🔄 Scraper Status</h3>
            <button
              onClick={fetchScraperStatus}
              className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 text-sm font-medium transition-colors"
            >
              Refresh
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-4 rounded-lg">
              <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Active Tasks</p>
              <div className="flex items-center gap-2">
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">{scraperStatus.active_tasks}</p>
                {scraperStatus.active_tasks > 0 && (
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600 dark:text-green-400 ml-1">Running</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-4 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400 mb-1">Total Logs</p>
              <p className="text-3xl font-bold text-green-700 dark:text-green-300">{scraperStatus.total_logs}</p>
            </div>
          </div>

          {/* Active Task Details */}
          {scraperStatus.task_details && scraperStatus.task_details.length > 0 && (
            <div className="mt-4">
              <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">🔍 Active Tasks Details</h4>
              <div className="space-y-2">
                {scraperStatus.task_details.map((task) => (
                  <div key={task.task_id} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{task.platform}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Status: <span className="font-medium capitalize">{task.status}</span>
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Started: {new Date(task.started_at).toLocaleTimeString()}
                        </p>
                        {task.incidents_saved > 0 && (
                          <p className="text-sm text-green-600 dark:text-green-400">
                            Incidents: {task.incidents_saved}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Status Message */}
          {scraperStatus.active_tasks === 0 && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                ✅ No active scraping tasks. Click "Start All Scrapers" to begin data collection.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Platforms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            Loading platforms...
          </div>
        ) : platforms.length > 0 ? (
          platforms.map((platform) => (
            <div key={platform.id} className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 hover:shadow-md dark:hover:shadow-slate-900/70 transition-shadow p-6 border border-gray-100 dark:border-slate-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{platform.name}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getPlatformTypeColor(platform.platform_type)}`}>
                    {platform.platform_type}
                  </span>
                </div>
                <div className={`w-3 h-3 rounded-full ${platform.is_active ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
              </div>

              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <p>🌐 <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline">
                  {platform.url}
                </a></p>
                <p>📊 Incidents Found: <span className="font-semibold text-gray-900 dark:text-white">{platform.total_incidents_found}</span></p>
                <p>⏱️ Frequency: <span className="font-semibold text-gray-900 dark:text-white">{platform.scraping_frequency / 60} min</span></p>
                {platform.relevance_score && (
                  <p>🎯 Relevance: <span className="font-semibold text-gray-900 dark:text-white">{(platform.relevance_score * 100).toFixed(0)}%</span></p>
                )}
                {platform.last_scraped && (
                  <p>🕐 Last Scraped: <span className="font-semibold text-gray-900 dark:text-white">
                    {new Date(platform.last_scraped).toLocaleString()}
                  </span></p>
                )}
                {platform.discovered_by_ml && (
                  <p className="text-purple-600 dark:text-purple-400 font-medium">🤖 ML Discovered</p>
                )}
              </div>

              <button
                onClick={() => handleStartScraping(platform.id)}
                disabled={!platform.is_active}
                className="w-full px-4 py-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
              >
                Start Scraping
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-500 dark:text-gray-400">
            No platforms configured
          </div>
        )}
      </div>
    </div>
  );
};

export default Platforms;
