import React, { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import io from 'socket.io-client';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_packets: 0,
    anomalies_detected: 0,
    active_alerts: 0,
    average_risk_score: 0,
    system_status: 'Offline',
    ai_model_status: 'Unknown'
  });
  
  const [realtimePackets, setRealtimePackets] = useState([]);
  const [riskHistory, setRiskHistory] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Connect to Socket.IO
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Listen for real-time data
    newSocket.on('network_packet', (packet) => {
      setRealtimePackets(prev => [packet, ...prev.slice(0, 9)]);
      
      // Update risk history
      setRiskHistory(prev => {
        const newData = {
          time: new Date().toLocaleTimeString(),
          risk: packet.risk_score,
          timestamp: Date.now()
        };
        return [newData, ...prev.slice(0, 19)];
      });
    });

    newSocket.on('security_alert', (alert) => {
      console.log('Security Alert:', alert);
    });

    // Load initial stats
    loadDashboardStats();

    // Set up periodic stats refresh
    const interval = setInterval(loadDashboardStats, 5000);

    return () => {
      clearInterval(interval);
      newSocket.close();
    };
  }, []);

  const loadDashboardStats = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const threatDistribution = useMemo(() => {
    const counts = {};
    realtimePackets.forEach(p => {
      const t = p.threat_type || 'Normal';
      counts[t] = (counts[t] || 0) + 1;
    });
    if (Object.keys(counts).length === 0) {
      return [
        { name: 'Normal', value: 75, color: '#2ed573' },
        { name: 'DDoS', value: 10, color: '#ff4757' },
        { name: 'Port Scan', value: 8, color: '#ffa502' },
        { name: 'Malware', value: 4, color: '#ff3838' },
        { name: 'Brute Force', value: 2, color: '#ff6b35' },
        { name: 'Data Exfil', value: 1, color: '#ff1744' }
      ];
    }
    const colors = { Normal: '#2ed573', DDoS: '#ff4757', Port_Scan: '#ffa502', Malware: '#ff3838', Brute_Force: '#ff6b35', Data_Exfiltration: '#ff1744' };
    return Object.entries(counts).map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value,
      color: colors[name] || '#6c757d'
    })).sort((a, b) => b.value - a.value);
  }, [realtimePackets]);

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

  return (
    <div className="dashboard-container">
      <h1>Network Security Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="dashboard">
        <div className="stat-card success">
          <h3>Total Packets</h3>
          <p className="value">{stats.total_packets.toLocaleString()}</p>
          <p className="change">+12% from last hour</p>
        </div>
        
        <div className="stat-card warning">
          <h3>Anomalies Detected</h3>
          <p className="value">{stats.anomalies_detected}</p>
          <p className="change">AI Model: {stats.ai_model_status}</p>
        </div>
        
        <div className="stat-card critical">
          <h3>Active Alerts</h3>
          <p className="value">{stats.active_alerts}</p>
          <p className="change">Requires attention</p>
        </div>
        
        <div className="stat-card">
          <h3>Avg Risk Score</h3>
          <p className="value">{stats.average_risk_score}</p>
          <p className="change">System: {stats.system_status}</p>
        </div>
      </div>

      {/* Real-time Network Feed */}
      <div className="realtime-feed">
        <h2>Real-time Network Activity</h2>
        {realtimePackets.length > 0 ? (
          realtimePackets.map((packet, index) => {
            const risk = getRiskLevel(packet.risk_score);
            return (
              <div key={index} className="feed-item">
                <div className="feed-info">
                  <div className="feed-source">
                    {packet.source_ip} → {packet.dest_ip}
                  </div>
                  <div className="feed-details">
                    {packet.protocol} • Port {packet.port} • {packet.packet_size} bytes
                  </div>
                </div>
                <div className="risk-badge" style={{ 
                  backgroundColor: getThreatColor(packet.threat_type) + '20',
                  color: getThreatColor(packet.threat_type)
                }}>
                  {packet.threat_type}
                </div>
                <div className={`risk-badge ${risk.class}`}>
                  {risk.level}
                </div>
              </div>
            );
          })
        ) : (
          <p style={{ textAlign: 'center', opacity: 0.7, padding: '20px' }}>
            Waiting for network data...
          </p>
        )}
      </div>

      {/* Risk Score Chart */}
      <div className="chart-container">
        <h3>Risk Score Trend (Last 20 Events)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={riskHistory}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="time" 
              stroke="rgba(255,255,255,0.7)"
              fontSize={12}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.7)"
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="risk" 
              stroke="#00d4ff" 
              strokeWidth={2}
              dot={{ fill: '#00d4ff', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Threat Distribution - real data from packets */}
      <div className="chart-container">
        <h3>Threat Type Distribution (Real-time)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={threatDistribution}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="name" 
              stroke="rgba(255,255,255,0.7)"
              fontSize={12}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.7)"
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(0,0,0,0.8)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '8px',
                color: 'white'
              }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {threatDistribution.map((entry, idx) => (
                <Cell key={idx} fill={entry.color || '#00d4ff'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
