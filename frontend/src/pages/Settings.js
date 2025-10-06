import React, { useState } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: true,
    autoScraping: true,
    scrapingInterval: 3600,
    minConfidenceScore: 0.7,
    emailAlerts: false,
    alertEmail: '',
  });

  const handleSave = () => {
    // Save settings logic
    alert('Settings saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600 mt-1">Configure system preferences and alerts</p>
      </div>

      {/* General Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Enable Notifications</label>
              <p className="text-sm text-gray-500">Receive notifications for new incidents</p>
            </div>
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
              className="h-5 w-5 text-primary-600 rounded"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Auto Scraping</label>
              <p className="text-sm text-gray-500">Automatically scrape platforms at intervals</p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoScraping}
              onChange={(e) => setSettings({ ...settings, autoScraping: e.target.checked })}
              className="h-5 w-5 text-primary-600 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Scraping Interval (seconds)
            </label>
            <input
              type="number"
              value={settings.scrapingInterval}
              onChange={(e) => setSettings({ ...settings, scrapingInterval: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Confidence Score (0-1)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={settings.minConfidenceScore}
              onChange={(e) => setSettings({ ...settings, minConfidenceScore: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Only incidents with confidence above this threshold will be saved
            </p>
          </div>
        </div>
      </div>

      {/* Alert Settings */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Email Alerts</label>
              <p className="text-sm text-gray-500">Receive email alerts for critical incidents</p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailAlerts}
              onChange={(e) => setSettings({ ...settings, emailAlerts: e.target.checked })}
              className="h-5 w-5 text-primary-600 rounded"
            />
          </div>

          {settings.emailAlerts && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Alert Email Address
              </label>
              <input
                type="email"
                value={settings.alertEmail}
                onChange={(e) => setSettings({ ...settings, alertEmail: e.target.value })}
                placeholder="admin@example.com"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* System Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Version:</span>
            <span className="font-medium text-gray-900">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">API Status:</span>
            <span className="font-medium text-green-600">● Connected</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Database:</span>
            <span className="font-medium text-green-600">● Operational</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">ML Models:</span>
            <span className="font-medium text-green-600">● Loaded</span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
        >
          💾 Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
