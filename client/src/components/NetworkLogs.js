import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, Filter } from 'lucide-react';

const NetworkLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/network-logs?limit=100');
      setLogs(response.data);
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevel = (score) => {
    if (score >= 80) return { level: 'High', class: 'risk-high' };
    if (score >= 60) return { level: 'Medium', class: 'risk-medium' };
    return { level: 'Low', class: 'risk-low' };
  };

  const getThreatColor = (threat) => {
    const colors = {
      'Normal': '#2ed573',
      'DDoS': '#ff4757',
      'Port_Scan': '#ffa502',
      'Malware': '#ff3838',
      'Brute_Force': '#ff6b35',
      'Data_Exfiltration': '#ff1744'
    };
    return colors[threat] || '#6c757d';
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    if (filter === 'anomalies') return log.is_anomaly;
    if (filter === 'high-risk') return log.risk_score >= 80;
    return true;
  });

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="logs-container">
      <div className="data-table">
        <div className="table-header">
          <h2>Network Traffic Logs</h2>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '5px',
                padding: '5px 10px',
                color: 'white'
              }}
            >
              <option value="all">All Logs</option>
              <option value="anomalies">Anomalies Only</option>
              <option value="high-risk">High Risk</option>
            </select>
            <button 
              onClick={loadLogs}
              style={{
                background: 'rgba(0,212,255,0.2)',
                border: '1px solid #00d4ff',
                borderRadius: '5px',
                padding: '5px 10px',
                color: '#00d4ff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
        
        <div className="table-container">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'white' }}>
              Loading network logs...
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Source IP</th>
                  <th>Destination IP</th>
                  <th>Protocol</th>
                  <th>Port</th>
                  <th>Size</th>
                  <th>Threat Type</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const risk = getRiskLevel(log.risk_score);
                  return (
                    <tr key={log.id}>
                      <td>{formatTimestamp(log.timestamp)}</td>
                      <td>{log.source_ip}</td>
                      <td>{log.dest_ip}</td>
                      <td>{log.protocol}</td>
                      <td>{log.port}</td>
                      <td>{log.packet_size} bytes</td>
                      <td>
                        <span 
                          className="risk-badge"
                          style={{ 
                            backgroundColor: getThreatColor(log.threat_type) + '20',
                            color: getThreatColor(log.threat_type)
                          }}
                        >
                          {log.threat_type}
                        </span>
                      </td>
                      <td>
                        <span className={`risk-badge ${risk.class}`}>
                          {log.risk_score.toFixed(1)}
                        </span>
                      </td>
                      <td>
                        {log.is_anomaly ? (
                          <span className="status-warning">⚠️ Anomaly</span>
                        ) : (
                          <span className="status-online">✓ Normal</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          
          {filteredLogs.length === 0 && !loading && (
            <div style={{ padding: '40px', textAlign: 'center', color: 'white', opacity: 0.7 }}>
              No network logs found
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NetworkLogs;
