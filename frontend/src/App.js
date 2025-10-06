import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LiveMonitor from './pages/LiveMonitor';
import Incidents from './pages/Incidents';
import MapView from './pages/MapView';
import Platforms from './pages/Platforms';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import DarkWebMonitor from './pages/DarkWebMonitor';
import './i18n'; // Initialize i18n

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/live" element={<LiveMonitor />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/darkweb" element={<DarkWebMonitor />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/platforms" element={<Platforms />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
