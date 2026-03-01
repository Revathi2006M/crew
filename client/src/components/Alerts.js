import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { AlertTriangle, RefreshCw, Shield } from 'lucide-react';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('security_alert', (alert) => {
      const newAlert = {
        id: alert.id || Date.now(),
        timestamp: alert.timestamp,
        alert_type: alert.alert_type,
        severity: alert.severity,
        source_ip: alert.source_ip,
        dest_ip: alert.dest_ip,
        description: alert.description,
        risk_score: alert.risk_score,
        status: alert.status || 'active',
      };
      setAlerts(prev => [newAlert, ...prev.slice(0, 99)]);
    });
    const interval = setInterval(loadAlerts, 5000);
    return () => {
      socket.close();
      clearInterval(interval);
    };
  }, []);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/alerts');
      setAlerts(response.data);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity.toLowerCase()) {
      case 'high': return '#ff4757';
      case 'medium': return '#ffa502';
      case 'low': return '#2ed573';
      default: return '#6c757d';
    }
  };

  const getAlertIcon = (alertType) => {
    switch (alertType) {
      case 'DDoS': return '🌊';
      case 'Port_Scan': return '🔍';
      case 'Malware': return '🦠';
      case 'Brute_Force': return '🔨';
      case 'Data_Exfiltration': return '📤';
      default: return '⚠️';
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const getAlertStats = () => {
    const high = alerts.filter(a => a.severity === 'High').length;
    const medium = alerts.filter(a => a.severity === 'Medium').length;
    const low = alerts.filter(a => a.severity === 'Low').length;
    const active = alerts.filter(a => a.status === 'active').length;
    
    return { high, medium, low, active };
  };

  const stats = getAlertStats();

  return (
    <div className="alerts-container">
      <h1>Security Alerts & Threats</h1>
      
      {/* Alert Statistics */}
      <div className="dashboard">
        <div className="stat-card critical">
          <h3>High Severity</h3>
          <p className="value">{stats.high}</p>
          <p className="change">Critical threats</p>
        </div>
        
        <div className="stat-card warning">
          <h3>Medium Severity</h3>
          <p className="value">{stats.medium}</p>
          <p className="change">Potential risks</p>
        </div>
        
        <div className="stat-card success">
          <h3>Low Severity</h3>
          <p className="value">{stats.low}</p>
          <p className="change">Minor issues</p>
        </div>
        
        <div className="stat-card">
          <h3>Active Alerts</h3>
          <p className="value">{stats.active}</p>
          <p className="change">Requiring attention</p>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="data-table">
        <div className="table-header">
          <h2>Security Alert Details</h2>
          <button 
            onClick={loadAlerts}
            style={{
              background: 'rgba(0,212,255,0.2)',
              border: '1px solid #00d4ff',
              borderRadius: '5px',
              padding: '8px 15px',
              color: '#00d4ff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <RefreshCw size={16} />
            Refresh Alerts
          </button>
        </div>
        
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'white' }}>
              Loading security alerts...
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Alert Type</th>
                  <th>Severity</th>
                  <th>Source IP</th>
                  <th>Target IP</th>
                  <th>Description</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.id}>
                    <td>{formatTimestamp(alert.timestamp)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{getAlertIcon(alert.alert_type)}</span>
                        {alert.alert_type}
                      </div>
                    </td>
                    <td>
                      <span 
                        className="risk-badge"
                        style={{ 
                          backgroundColor: getSeverityColor(alert.severity) + '20',
                          color: getSeverityColor(alert.severity)
                        }}
                      >
                        {alert.severity}
                      </span>
                    </td>
                    <td>{alert.source_ip}</td>
                    <td>{alert.dest_ip}</td>
                    <td>{alert.description}</td>
                    <td>
                      <span 
                        className="risk-badge"
                        style={{ 
                          backgroundColor: alert.risk_score >= 80 ? '#ff475720' : 
                                          alert.risk_score >= 60 ? '#ffa50220' : '#2ed57320',
                          color: alert.risk_score >= 80 ? '#ff4757' : 
                                alert.risk_score >= 60 ? '#ffa502' : '#2ed573'
                        }}
                      >
                        {alert.risk_score.toFixed(1)}
                      </span>
                    </td>
                    <td>
                      {alert.status === 'active' ? (
                        <span className="status-warning">🔴 Active</span>
                      ) : (
                        <span className="status-online">✅ Resolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          
          {alerts.length === 0 && !loading && (
            <div style={{ 
              padding: '60px', 
              textAlign: 'center', 
              color: 'white', 
              opacity: 0.7 
            }}>
              <Shield size={48} style={{ marginBottom: '20px', opacity: 0.5 }} />
              <h3>No Security Alerts</h3>
              <p>Your network appears to be secure!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alerts;
