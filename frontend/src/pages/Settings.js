import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    // Dashboard Settings
    dashboardRefreshInterval: '30',
    showRealTimeAlerts: true,
    enableSoundNotifications: false,
    
    // Security Scanner Settings
    defaultScanDepth: 'standard',
    autoSavePDFReports: true,
    includePreventiveActions: true,
    
    // Reports Settings
    defaultTimeRange: '30',
    itemsPerPage: '10',
    exportFormat: 'csv',
    
    // Notification Settings
    emailNotifications: true,
    criticalIncidentAlerts: true,
    weeklyReports: false,
    
    // Display Settings
    compactMode: false,
    showTooltips: true,
    animationsEnabled: true,
    
    // Data Settings
    cacheData: true,
    dataRetentionDays: '90',
    
    // Privacy Settings
    shareUsageData: false,
    allowCookies: true
  });

  const [activeTab, setActiveTab] = useState('general');
  const [showSaveMessage, setShowSaveMessage] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('surakshaNetraSettings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(prevSettings => ({ ...prevSettings, ...parsedSettings }));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = () => {
    try {
      localStorage.setItem('surakshaNetraSettings', JSON.stringify(settings));
      setShowSaveMessage(true);
      setTimeout(() => setShowSaveMessage(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  // Handle setting changes
  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Reset settings to defaults
  const resetToDefaults = () => {
    const defaultSettings = {
      dashboardRefreshInterval: '30',
      showRealTimeAlerts: true,
      enableSoundNotifications: false,
      defaultScanDepth: 'standard',
      autoSavePDFReports: true,
      includePreventiveActions: true,
      defaultTimeRange: '30',
      itemsPerPage: '10',
      exportFormat: 'csv',
      emailNotifications: true,
      criticalIncidentAlerts: true,
      weeklyReports: false,
      compactMode: false,
      showTooltips: true,
      animationsEnabled: true,
      cacheData: true,
      dataRetentionDays: '90',
      shareUsageData: false,
      allowCookies: true
    };
    setSettings(defaultSettings);
  };

  const tabs = [
    { id: 'general', name: 'General', icon: '⚙️' },
    { id: 'dashboard', name: 'Dashboard', icon: '📊' },
    { id: 'security', name: 'Security Scanner', icon: '🔍' },
    { id: 'reports', name: 'Reports', icon: '📋' },
    { id: 'notifications', name: 'Notifications', icon: '🔔' },
    { id: 'privacy', name: 'Privacy', icon: '🔒' }
  ];

  const SettingItem = ({ title, description, children }) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-slate-700 last:border-b-0">
      <div className="flex-1">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white">{title}</h4>
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{description}</p>
        )}
      </div>
      <div className="ml-4">
        {children}
      </div>
    </div>
  );

  const Toggle = ({ checked, onChange }) => (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  const Select = ({ value, onChange, options }) => (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-1 text-sm border border-gray-300 dark:border-slate-600 rounded bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Theme"
              description="Choose between light and dark mode"
            >
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Light</span>
                <Toggle checked={isDarkMode} onChange={toggleTheme} />
                <span className="text-sm text-gray-600 dark:text-gray-400">Dark</span>
              </div>
            </SettingItem>
            
            <SettingItem
              title="Compact Mode"
              description="Reduce spacing and use smaller elements"
            >
              <Toggle
                checked={settings.compactMode}
                onChange={(value) => handleSettingChange('compactMode', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Show Tooltips"
              description="Display helpful tooltips on hover"
            >
              <Toggle
                checked={settings.showTooltips}
                onChange={(value) => handleSettingChange('showTooltips', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Animations"
              description="Enable smooth animations and transitions"
            >
              <Toggle
                checked={settings.animationsEnabled}
                onChange={(value) => handleSettingChange('animationsEnabled', value)}
              />
            </SettingItem>
          </div>
        );

      case 'dashboard':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Refresh Interval"
              description="How often to update dashboard data"
            >
              <Select
                value={settings.dashboardRefreshInterval}
                onChange={(value) => handleSettingChange('dashboardRefreshInterval', value)}
                options={[
                  { value: '15', label: '15 seconds' },
                  { value: '30', label: '30 seconds' },
                  { value: '60', label: '1 minute' },
                  { value: '300', label: '5 minutes' },
                  { value: '0', label: 'Manual only' }
                ]}
              />
            </SettingItem>
            
            <SettingItem
              title="Real-time Alerts"
              description="Show popup alerts for new incidents"
            >
              <Toggle
                checked={settings.showRealTimeAlerts}
                onChange={(value) => handleSettingChange('showRealTimeAlerts', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Sound Notifications"
              description="Play sound for critical incidents"
            >
              <Toggle
                checked={settings.enableSoundNotifications}
                onChange={(value) => handleSettingChange('enableSoundNotifications', value)}
              />
            </SettingItem>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Default Scan Depth"
              description="Default security scan thoroughness"
            >
              <Select
                value={settings.defaultScanDepth}
                onChange={(value) => handleSettingChange('defaultScanDepth', value)}
                options={[
                  { value: 'quick', label: 'Quick Scan' },
                  { value: 'standard', label: 'Standard Scan' },
                  { value: 'deep', label: 'Deep Scan' }
                ]}
              />
            </SettingItem>
            
            <SettingItem
              title="Auto-save PDF Reports"
              description="Automatically download PDF reports after scanning"
            >
              <Toggle
                checked={settings.autoSavePDFReports}
                onChange={(value) => handleSettingChange('autoSavePDFReports', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Include Preventive Actions"
              description="Add preventive recommendations to PDF reports"
            >
              <Toggle
                checked={settings.includePreventiveActions}
                onChange={(value) => handleSettingChange('includePreventiveActions', value)}
              />
            </SettingItem>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Default Time Range"
              description="Default time period for incident reports"
            >
              <Select
                value={settings.defaultTimeRange}
                onChange={(value) => handleSettingChange('defaultTimeRange', value)}
                options={[
                  { value: '7', label: 'Last 7 days' },
                  { value: '30', label: 'Last 30 days' },
                  { value: '90', label: 'Last 90 days' },
                  { value: '365', label: 'Last year' }
                ]}
              />
            </SettingItem>
            
            <SettingItem
              title="Items Per Page"
              description="Number of incidents to show per page"
            >
              <Select
                value={settings.itemsPerPage}
                onChange={(value) => handleSettingChange('itemsPerPage', value)}
                options={[
                  { value: '5', label: '5 items' },
                  { value: '10', label: '10 items' },
                  { value: '25', label: '25 items' },
                  { value: '50', label: '50 items' }
                ]}
              />
            </SettingItem>
            
            <SettingItem
              title="Default Export Format"
              description="Preferred format for data exports"
            >
              <Select
                value={settings.exportFormat}
                onChange={(value) => handleSettingChange('exportFormat', value)}
                options={[
                  { value: 'csv', label: 'CSV' },
                  { value: 'json', label: 'JSON' },
                  { value: 'html', label: 'HTML' }
                ]}
              />
            </SettingItem>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Email Notifications"
              description="Receive email updates about incidents"
            >
              <Toggle
                checked={settings.emailNotifications}
                onChange={(value) => handleSettingChange('emailNotifications', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Critical Incident Alerts"
              description="Immediate alerts for critical security incidents"
            >
              <Toggle
                checked={settings.criticalIncidentAlerts}
                onChange={(value) => handleSettingChange('criticalIncidentAlerts', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Weekly Reports"
              description="Receive weekly summary reports"
            >
              <Toggle
                checked={settings.weeklyReports}
                onChange={(value) => handleSettingChange('weeklyReports', value)}
              />
            </SettingItem>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-1">
            <SettingItem
              title="Cache Data"
              description="Store data locally for faster loading"
            >
              <Toggle
                checked={settings.cacheData}
                onChange={(value) => handleSettingChange('cacheData', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Data Retention"
              description="How long to keep cached data"
            >
              <Select
                value={settings.dataRetentionDays}
                onChange={(value) => handleSettingChange('dataRetentionDays', value)}
                options={[
                  { value: '30', label: '30 days' },
                  { value: '90', label: '90 days' },
                  { value: '180', label: '6 months' },
                  { value: '365', label: '1 year' }
                ]}
              />
            </SettingItem>
            
            <SettingItem
              title="Share Usage Data"
              description="Help improve SurakshaNetra by sharing anonymous usage data"
            >
              <Toggle
                checked={settings.shareUsageData}
                onChange={(value) => handleSettingChange('shareUsageData', value)}
              />
            </SettingItem>
            
            <SettingItem
              title="Allow Cookies"
              description="Enable cookies for better user experience"
            >
              <Toggle
                checked={settings.allowCookies}
                onChange={(value) => handleSettingChange('allowCookies', value)}
              />
            </SettingItem>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">⚙️ Settings</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Customize your SurakshaNetra experience</p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={resetToDefaults}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            Reset to Defaults
          </button>
          <button
            onClick={saveSettings}
            className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>

      {/* Success Message */}
      {showSaveMessage && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-green-500 text-xl mr-2">✅</span>
            <p className="text-sm text-green-700 dark:text-green-300">Settings saved successfully!</p>
          </div>
        </div>
      )}

      {/* Settings Content */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 dark:bg-slate-700 border-r border-gray-200 dark:border-slate-600">
            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Categories</h3>
              <nav className="space-y-1">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-600'
                    }`}
                  >
                    <span className="mr-3">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {tabs.find(tab => tab.id === activeTab)?.name} Settings
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Configure your {tabs.find(tab => tab.id === activeTab)?.name.toLowerCase()} preferences
              </p>
            </div>
            
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start">
          <span className="text-blue-500 text-xl mr-3 mt-0.5">💡</span>
          <div>
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">Settings Information</h4>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              Your settings are saved locally in your browser. Some settings may require a page refresh to take effect. 
              Settings will be preserved across sessions but may be reset if you clear your browser data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
