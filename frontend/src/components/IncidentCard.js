import React from 'react';
import { formatISTTime } from '../utils/timeUtils';

const IncidentCard = ({ incident, onClick }) => {
  const severityColors = {
    critical: 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800',
    high: 'bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 border-orange-200 dark:border-orange-800',
    medium: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800',
    low: 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800',
  };

  const severityColor = severityColors[incident.severity] || severityColors.medium;

  return (
    <div
      onClick={onClick}
      className="bg-white dark:bg-slate-800 rounded-lg shadow dark:shadow-slate-900/50 hover:shadow-md dark:hover:shadow-slate-900/70 transition-shadow cursor-pointer p-4 border border-gray-200 dark:border-slate-700 w-full max-w-full overflow-hidden"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span className={`px-2 py-1 rounded text-xs font-semibold ${severityColor} whitespace-nowrap`}>
              {incident.severity?.toUpperCase()}
            </span>
            {incident.is_india_related && (
              <span className="px-2 py-1 rounded text-xs font-semibold bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 whitespace-nowrap">
                🇮🇳 India
              </span>
            )}
            {incident.apt_group && (
              <span className="px-2 py-1 rounded text-xs font-semibold bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-300 truncate max-w-[150px]">
                {incident.apt_group}
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 break-words">
            {incident.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3 break-words">
            {incident.description || 'No description available'}
          </p>
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            <span className="whitespace-nowrap">📁 {incident.sector || 'General'}</span>
            {incident.city && <span className="whitespace-nowrap">📍 {incident.city}</span>}
            {!incident.city && incident.state && <span className="whitespace-nowrap">📍 {incident.state}</span>}
            <span className="whitespace-nowrap">🌐 {incident.source_platform}</span>
            <span className="whitespace-nowrap">📅 {new Date(incident.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncidentCard;
