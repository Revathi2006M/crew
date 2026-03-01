import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import io from 'socket.io-client';
import Dashboard from './components/Dashboard';
import NetworkLogs from './components/NetworkLogs';
import Alerts from './components/Alerts';
import SystemInfo from './components/SystemInfo';
import AgenticIDS from './components/AgenticIDS';
import AttackSimulator from './components/AttackSimulator';
import Navigation from './components/Navigation';
import './App.css';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    fetch('/api/dashboard/stats')
      .then(response => {
        if (response.ok) setIsConnected(true);
      })
      .catch(() => setIsConnected(false));
  }, []);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('security_alert', (alert) => {
      const severity = (alert.severity || '').toLowerCase();
      const level = severity === 'high' ? 'high' : severity === 'medium' ? 'medium' : 'low';
      const id = Date.now() + Math.random();
      setToasts(prev => [...prev.slice(-4), { id, level, alert }]);
      setTimeout(() => {
        setToasts(t => t.filter(x => x.id !== id));
      }, 6000);
    });
    return () => socket.close();
  }, []);

  return (
    <Router>
      <div className="App">
        <div className="toast-container">
          {toasts.map(({ id, level, alert }) => (
            <div key={id} className={`toast ${level}`}>
              <span>{alert.alert_type}</span>
              <span style={{ opacity: 0.9 }}>{alert.description}</span>
            </div>
          ))}
        </div>
        <Navigation />
        <div className="main-content">
          {!isConnected && (
            <div className="connection-warning">
              <h3>⚠️ Backend Connection Lost</h3>
              <p>Please ensure the Flask server is running on port 5000</p>
            </div>
          )}
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/agentic" element={<AgenticIDS />} />
            <Route path="/simulator" element={<AttackSimulator />} />
            <Route path="/logs" element={<NetworkLogs />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/system" element={<SystemInfo />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
