import React, { useState, useEffect } from 'react';
import { getPlatforms, startScraping, getScraperStatus } from '../services/api';

const Platforms = () => {
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraperStatus, setScraperStatus] = useState(null);

  useEffect(() => {
    fetchPlatforms();
    fetchScraperStatus();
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
      await startScraping(platformId);
      alert('✅ Scraping started successfully!\n\n📊 Dashboard will auto-update in 60 seconds.\n🗺️ Check Map View and Analytics for new data.');
      fetchScraperStatus();
      
      // Poll for completion
      const pollInterval = setInterval(async () => {
        const status = await getScraperStatus();
        if (status.data.active_tasks === 0) {
          clearInterval(pollInterval);
          alert('🎉 Scraping completed!\n\n✅ New incidents have been added.\n📊 Dashboard, Map, and Analytics have been updated.');
        }
      }, 10000); // Check every 10 seconds
      
      // Stop polling after 5 minutes
      setTimeout(() => clearInterval(pollInterval), 300000);
    } catch (error) {
      console.error('Error starting scraper:', error);
      alert('❌ Failed to start scraping. Please try again.');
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
          <h2 className="text-3xl font-bold text-gray-900">Data Sources & Platforms</h2>
          <p className="text-gray-600 mt-1">Manage platforms for cyber incident data collection</p>
        </div>
        <button
          onClick={() => handleStartScraping()}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
        >
          🚀 Start All Scrapers
        </button>
      </div>

      {/* Scraper Status */}
      {scraperStatus && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Scraper Status</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Active Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{scraperStatus.active_tasks}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Logs</p>
              <p className="text-2xl font-bold text-gray-900">{scraperStatus.total_logs}</p>
            </div>
          </div>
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
            <div key={platform.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{platform.name}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getPlatformTypeColor(platform.platform_type)}`}>
                    {platform.platform_type}
                  </span>
                </div>
                <div className={`w-3 h-3 rounded-full ${platform.is_active ? 'bg-green-500' : 'bg-gray-300'}`} />
              </div>

              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <p>🌐 <a href={platform.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                  {platform.url}
                </a></p>
                <p>📊 Incidents Found: <span className="font-semibold text-gray-900">{platform.total_incidents_found}</span></p>
                <p>⏱️ Frequency: <span className="font-semibold text-gray-900">{platform.scraping_frequency / 60} min</span></p>
                {platform.relevance_score && (
                  <p>🎯 Relevance: <span className="font-semibold text-gray-900">{(platform.relevance_score * 100).toFixed(0)}%</span></p>
                )}
                {platform.last_scraped && (
                  <p>🕐 Last Scraped: <span className="font-semibold text-gray-900">
                    {new Date(platform.last_scraped).toLocaleString()}
                  </span></p>
                )}
                {platform.discovered_by_ml && (
                  <p className="text-purple-600 font-medium">🤖 ML Discovered</p>
                )}
              </div>

              <button
                onClick={() => handleStartScraping(platform.id)}
                disabled={!platform.is_active}
                className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Start Scraping
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-gray-500">
            No platforms configured
          </div>
        )}
      </div>
    </div>
  );
};

export default Platforms;
