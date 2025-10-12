import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LiveMonitor from './pages/LiveMonitor';
import Incidents from './pages/Incidents';
import MapView from './pages/MapView';
import Platforms from './pages/Platforms';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import SecurityScanner from './pages/SecurityScanner';
import EthicalHackers from './pages/EthicalHackers';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/live" element={<LiveMonitor />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/platforms" element={<Platforms />} />
            <Route path="/security-scanner" element={<SecurityScanner />} />
            <Route path="/ethical-hackers" element={<EthicalHackers />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
