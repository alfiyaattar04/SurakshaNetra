import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const MapView = () => {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchMapData();
  }, []);

  const fetchMapData = async () => {
    try {
      const response = await axios.get(`${API_URL}/realtime/incidents/map`);
      setIncidents(response.data.incidents);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching map data:', error);
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: 'bg-red-600',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500',
    };
    return colors[severity] || 'bg-gray-500';
  };

  const filteredIncidents = filter === 'all' 
    ? incidents 
    : incidents.filter(i => i.severity === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading map data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Geographic Map View</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Incident locations across India (Last 7 days)</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-4 border border-gray-100 dark:border-slate-700">
        <div className="flex items-center space-x-4">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by Severity:</span>
          {['all', 'critical', 'high', 'medium', 'low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                filter === sev
                  ? 'bg-primary-600 dark:bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
              }`}
            >
              {sev.charAt(0).toUpperCase() + sev.slice(1)}
            </button>
          ))}
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({filteredIncidents.length} incidents)
          </span>
        </div>
      </div>

      {/* Map Placeholder and List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Area */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">India Map</h3>
          
          {/* India Map with Incident Markers */}
          <div className="relative rounded-lg border-2 border-gray-300 dark:border-slate-600 overflow-hidden bg-white dark:bg-slate-800">
            {/* Map Title */}
            <div className="text-center py-4 bg-gradient-to-r from-primary-600 to-blue-600 dark:from-primary-500 dark:to-blue-500">
              <p className="text-2xl font-bold text-white">🗺️ India - Cyber Incident Map</p>
              <p className="text-sm text-blue-100">Geographic Distribution of Threats</p>
            </div>
            
            {/* India Map with Markers */}
            <div className="relative w-full h-[850px] bg-gradient-to-br from-blue-100 via-white to-green-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
              {/* India Geographical Map - Ultra Clear */}
              <img 
                src="https://www.mapsofindia.com/maps/india-political-map.jpg"
                alt="India Geographical Map"
                className="w-full h-full object-contain drop-shadow-2xl brightness-105 contrast-110"
                onError={(e) => {
                  // High quality fallback 1
                  e.target.src = "https://cdn.britannica.com/48/1648-050-6BFDC4C9/India.jpg";
                  e.target.onerror = () => {
                    // High quality fallback 2
                    e.target.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/India_physical_map.svg/1200px-India_physical_map.svg.png";
                    e.target.onerror = () => {
                      // Final fallback - clear political map
                      e.target.src = "https://www.mapsofindia.com/maps/india-political-map.jpg";
                    };
                  };
                }}
              />
              
              {/* Incident Markers Overlay with Accurate Positioning */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                {filteredIncidents.map((incident) => {
                  // More accurate India bounds for geographical map
                  // Latitude: 8.4°N (Kanyakumari) to 35.5°N (Kashmir)
                  // Longitude: 68.7°E (Gujarat) to 97.4°E (Arunachal Pradesh)
                  
                  // Calculate position with proper scaling
                  const latRange = 35.5 - 8.4;
                  const lonRange = 97.4 - 68.7;
                  
                  // Convert lat/lon to percentage (inverted for latitude)
                  const latPercent = ((35.5 - incident.latitude) / latRange) * 100;
                  const lonPercent = ((incident.longitude - 68.7) / lonRange) * 100;
                  
                  // Apply map-specific adjustments for better accuracy
                  // Account for map padding and projection
                  const adjustedLatPercent = latPercent * 0.85 + 7.5; // Scale and offset
                  const adjustedLonPercent = lonPercent * 0.85 + 7.5;
                  
                  // Ensure markers stay within visible bounds
                  const boundedLatPercent = Math.max(5, Math.min(95, adjustedLatPercent));
                  const boundedLonPercent = Math.max(5, Math.min(95, adjustedLonPercent));
                  
                  return (
                    <div
                      key={incident.id}
                      onClick={() => setSelectedIncident(incident)}
                      className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-10"
                      style={{
                        top: `${boundedLatPercent}%`,
                        left: `${boundedLonPercent}%`
                      }}
                      title={`${incident.city || incident.state} - ${incident.severity}`}
                    >
                      {/* Enhanced Pulsing Marker */}
                      <div className="relative group">
                        {/* Main marker */}
                        <div className={`w-8 h-8 rounded-full ${getSeverityColor(incident.severity)} border-4 border-white dark:border-slate-900 shadow-2xl animate-pulse hover:scale-150 transition-all duration-300`}>
                          <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
                            📍
                          </div>
                        </div>
                        {/* Ping animation */}
                        <div className={`absolute top-0 left-0 w-8 h-8 rounded-full ${getSeverityColor(incident.severity)} opacity-30 animate-ping`}></div>
                        
                        {/* Enhanced Tooltip on Hover */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 hidden group-hover:block z-20 animate-fade-in">
                          <div className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-slate-800 dark:to-slate-700 text-white px-4 py-3 rounded-xl shadow-2xl border border-gray-700 dark:border-slate-600 min-w-[150px]">
                            <p className="font-bold text-sm mb-1">📍 {incident.city || incident.state}</p>
                            <p className={`text-xs font-semibold ${
                              incident.severity === 'critical' ? 'text-red-400' :
                              incident.severity === 'high' ? 'text-orange-400' :
                              incident.severity === 'medium' ? 'text-yellow-400' :
                              'text-green-400'
                            }`}>
                              {incident.severity?.toUpperCase()} SEVERITY
                            </p>
                            <p className="text-xs text-gray-300 mt-1 truncate max-w-[200px]">
                              {incident.title}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              📁 {incident.sector || 'General'}
                            </p>
                          </div>
                          {/* Tooltip arrow */}
                          <div className="w-3 h-3 bg-gray-900 dark:bg-slate-800 transform rotate-45 mx-auto -mt-1.5"></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
          </div>
          
          {/* Legend and Stats - Below the Map */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Legend */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg border-2 border-gray-300 dark:border-slate-600">
              <p className="font-bold mb-3 text-gray-800 dark:text-white text-sm">📊 Severity Legend:</p>
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-full bg-red-600 border-2 border-white dark:border-slate-900 shadow-lg animate-pulse flex items-center justify-center text-xs">📍</div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Critical</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-full bg-orange-500 border-2 border-white dark:border-slate-900 shadow-lg animate-pulse flex items-center justify-center text-xs">📍</div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">High</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-full bg-yellow-500 border-2 border-white dark:border-slate-900 shadow-lg animate-pulse flex items-center justify-center text-xs">📍</div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Medium</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-full bg-green-500 border-2 border-white dark:border-slate-900 shadow-lg animate-pulse flex items-center justify-center text-xs">📍</div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Low</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-300 dark:border-slate-600">
                <p className="text-xs text-gray-600 dark:text-gray-400">💡 Hover over markers for details</p>
              </div>
            </div>
            
            {/* Stats Box */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-lg border-2 border-gray-300 dark:border-slate-600">
              <p className="font-bold mb-3 text-gray-800 dark:text-white text-sm">📊 Map Statistics:</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-primary-600 dark:text-primary-400 font-bold">📍</span>
                  <span className="text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">{new Set(filteredIncidents.map(i => i.city || i.state)).size}</span> Locations
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-red-600 dark:text-red-400 font-bold">🚨</span>
                  <span className="text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">{filteredIncidents.length}</span> Incidents
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">📅</span>
                  <span className="text-gray-700 dark:text-gray-300">Last 7 Days</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-300 dark:border-slate-600">
                <p className="text-xs text-gray-600 dark:text-gray-400">🗺️ Geographical Map of India</p>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-4 text-center">
            💡 For production: Integrate with Leaflet, Google Maps, or Mapbox for interactive maps
          </p>
        </div>

        {/* Incident List */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Incidents by Location</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                onClick={() => setSelectedIncident(incident)}
                className={`p-3 border rounded-lg cursor-pointer hover:shadow-md transition-shadow ${
                  selectedIncident?.id === incident.id 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 dark:border-primary-400' 
                    : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className={`px-2 py-1 rounded text-xs font-semibold text-white ${getSeverityColor(incident.severity)}`}>
                    {incident.severity?.toUpperCase()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(incident.created_at).toLocaleDateString()}
                  </div>
                </div>
                <h4 className="font-semibold text-sm text-gray-900 dark:text-white mb-1 line-clamp-2">
                  {incident.title}
                </h4>
                <div className="flex items-center space-x-2 text-xs text-gray-600 dark:text-gray-400">
                  <span>📍 {incident.city || incident.state || 'India'}</span>
                  <span>•</span>
                  <span>{incident.sector}</span>
                </div>
                {incident.latitude && incident.longitude && (
                  <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    Coordinates: {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Incident Details */}
      {selectedIncident && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 p-6 border border-gray-100 dark:border-slate-700">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Selected Incident Details</h3>
            <button
              onClick={() => setSelectedIncident(null)}
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Title</p>
              <p className="font-semibold text-gray-900 dark:text-white">{selectedIncident.title}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Severity</p>
              <span className={`px-3 py-1 rounded text-sm font-semibold text-white ${getSeverityColor(selectedIncident.severity)}`}>
                {selectedIncident.severity?.toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {selectedIncident.city && `${selectedIncident.city}, `}
                {selectedIncident.state || 'India'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Sector</p>
              <p className="font-semibold text-gray-900 dark:text-white">{selectedIncident.sector}</p>
            </div>
            {selectedIncident.latitude && selectedIncident.longitude && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">Coordinates</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">
                  Lat: {selectedIncident.latitude.toFixed(6)}, Lon: {selectedIncident.longitude.toFixed(6)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
