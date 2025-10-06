import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';

const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { isDarkMode, toggleTheme } = useTheme();

  const navigation = [
    { name: 'Dashboard', path: '/', icon: '📊' },
    { name: 'Live Monitor', path: '/live', icon: '🔴' },
    { name: 'Incidents', path: '/incidents', icon: '🚨' },
    { name: 'Map View', path: '/map', icon: '🗺️' },
    { name: 'Dark Web Monitor', path: '/darkweb', icon: '🕵️' },
    { name: 'Reports', path: '/reports', icon: '📋' },
    { name: 'Platforms', path: '/platforms', icon: '🌐' },
    { name: 'Settings', path: '/settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen">
      {/* Header with Gradient */}
      <header className="glass sticky top-0 z-50 shadow-lg">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-slate-700 transition-all"
              >
                <span className="text-2xl">☰</span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="text-3xl">🛡️</div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-blue-600 dark:from-primary-400 dark:to-blue-400 bg-clip-text text-transparent">
                    SurakshaNetra
                  </h1>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Real-time Cyber Threat Intelligence</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* Language Switcher */}
              <LanguageSwitcher />
              
              {/* Theme Toggle Button - Enhanced */}
              <button
                onClick={toggleTheme}
                className="relative inline-flex items-center justify-center w-16 h-9 rounded-full bg-gradient-to-r from-primary-100 to-blue-100 dark:from-slate-700 dark:to-slate-600 transition-all duration-300 hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800"
                aria-label="Toggle dark mode"
              >
                <span className="sr-only">Toggle theme</span>
                <div className={`absolute left-1 transition-all duration-300 ${isDarkMode ? 'translate-x-7' : 'translate-x-0'}`}>
                  <div className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 shadow-lg flex items-center justify-center border-2 border-primary-200 dark:border-slate-500">
                    {isDarkMode ? (
                      <span className="text-lg">🌙</span>
                    ) : (
                      <span className="text-lg">☀️</span>
                    )}
                  </div>
                </div>
              </button>
              <div className="hidden sm:flex items-center space-x-2 px-3 py-1 rounded-lg bg-primary-50 dark:bg-slate-700">
                <span className="text-sm font-medium text-primary-700 dark:text-primary-300">NCIIPC</span>
              </div>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg hover:shadow-glow transition-all cursor-pointer">
                A
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar - Clean & Efficient */}
        {sidebarOpen && (
          <aside className="fixed left-0 top-0 pt-20 h-screen w-64 glass border-r border-gray-200/50 dark:border-slate-700/50 overflow-y-auto z-40">
            <nav className="p-3 space-y-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-primary-500 to-blue-500 text-white shadow-md font-semibold'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700/70'
                    }`}
                  >
                    <span className={`text-xl ${isActive ? '' : 'opacity-70 group-hover:opacity-100'}`}>
                      {item.icon}
                    </span>
                    <span className="text-sm font-medium">{item.name}</span>
                    {isActive && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white"></div>
                    )}
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className={`pt-20 ${sidebarOpen ? 'ml-64' : 'ml-0'} transition-all duration-300 min-h-screen overflow-x-hidden`}>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1600px] pt-0 pb-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
