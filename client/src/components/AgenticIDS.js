import React, { useState, useEffect } from 'react';
import { Shield, Activity, AlertTriangle, CheckCircle, XCircle, Eye, Brain, Network, TrendingUp, Zap } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const AgenticIDS = () => {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    totalPackets: 0,
    threats: 0,
    benign: 0,
    blocked: 0
  });
  const [networkData, setNetworkData] = useState([]);
  const [threatDistribution, setThreatDistribution] = useState([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [agentStatus, setAgentStatus] = useState({
    detector: 'idle',
    analyzer: 'idle',
    responder: 'idle'
  });
  const [selectedAlert, setSelectedAlert] = useState(null);

  // Threat types for simulation
  const threatTypes = ['DoS', 'Port Scan', 'SQL Injection', 'DDoS', 'Malware', 'Brute Force'];
  
  // ML Model confidence simulation
  const generateMLPrediction = () => {
    const isThreat = Math.random() > 0.7;
    const confidence = isThreat ? 0.75 + Math.random() * 0.24 : 0.3 + Math.random() * 0.4;
    return { isThreat, confidence };
  };

  // Agent decision-making logic
  const agentDecision = (threat, confidence, context) => {
    if (confidence > 0.9 && threat) {
      return { action: 'block', reason: 'High confidence threat detected' };
    } else if (confidence > 0.75 && threat) {
      return { action: 'alert', reason: 'Potential threat - monitoring' };
    } else if (confidence > 0.5 && threat) {
      return { action: 'investigate', reason: 'Suspicious activity detected' };
    }
    return { action: 'allow', reason: 'Traffic appears normal' };
  };

  // Simulate network monitoring
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      // Update agent status
      setAgentStatus({
        detector: 'active',
        analyzer: 'processing',
        responder: Math.random() > 0.8 ? 'responding' : 'standby'
      });

      // Generate network packet
      const prediction = generateMLPrediction();
      const timestamp = new Date().toLocaleTimeString();
      
      const packet = {
        id: Date.now(),
        timestamp,
        sourceIP: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        destIP: `192.168.1.${Math.floor(Math.random() * 255)}`,
        port: Math.floor(Math.random() * 65535),
        protocol: ['TCP', 'UDP', 'ICMP'][Math.floor(Math.random() * 3)],
        isThreat: prediction.isThreat,
        confidence: prediction.confidence,
        threatType: prediction.isThreat ? threatTypes[Math.floor(Math.random() * threatTypes.length)] : 'Normal',
      };

      const decision = agentDecision(packet.isThreat, packet.confidence, packet);
      packet.action = decision.action;
      packet.reason = decision.reason;

      // Update stats
      setStats(prev => ({
        totalPackets: prev.totalPackets + 1,
        threats: prev.threats + (packet.isThreat ? 1 : 0),
        benign: prev.benign + (packet.isThreat ? 0 : 1),
        blocked: prev.blocked + (packet.action === 'block' ? 1 : 0)
      }));

      // Add to alerts if threat detected
      if (packet.isThreat) {
        setAlerts(prev => [packet, ...prev].slice(0, 50));
      }

      // Update network data for chart
      setNetworkData(prev => {
        const newData = [...prev, {
          time: timestamp,
          packets: prev.length + 1,
          threats: packet.isThreat ? 1 : 0
        }].slice(-20);
        return newData;
      });

      // Update threat distribution
      if (packet.isThreat) {
        setThreatDistribution(prev => {
          const existing = prev.find(t => t.name === packet.threatType);
          if (existing) {
            return prev.map(t => 
              t.name === packet.threatType 
                ? { ...t, value: t.value + 1 }
                : t
            );
          }
          return [...prev, { name: packet.threatType, value: 1 }];
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    if (!isMonitoring) {
      setAgentStatus({
        detector: 'active',
        analyzer: 'active',
        responder: 'standby'
      });
    } else {
      setAgentStatus({
        detector: 'idle',
        analyzer: 'idle',
        responder: 'idle'
      });
    }
  };

  const resetSystem = () => {
    setAlerts([]);
    setStats({ totalPackets: 0, threats: 0, benign: 0, blocked: 0 });
    setNetworkData([]);
    setThreatDistribution([]);
    setIsMonitoring(false);
    setAgentStatus({ detector: 'idle', analyzer: 'idle', responder: 'idle' });
  };

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#06b6d4'];

  const HeroIcon = () => (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: 64, height: 64 }}>
      <path d="M32 4L8 14v18c0 14 10 27 24 32 14-5 24-18 24-32V14L32 4z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" fill="none" opacity="0.9" />
      <circle cx="32" cy="26" r="6" stroke="currentColor" strokeWidth="2" fill="none" />
      <path d="M26 38h12M32 32v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="26" r="2" fill="currentColor" opacity="0.8" />
    </svg>
  );

  return (
    <div className="agentic-page">
      <div className="agentic-inner">
        {/* Hero with visual */}
        <div className="agentic-hero">
          <div className="agentic-hero-left">
            <div className="agentic-hero-visual">
              <HeroIcon />
            </div>
            <div className="agentic-hero-text">
              <h1>Agentic AI Network IDS</h1>
              <p>Autonomous Threat Detection & Response System</p>
            </div>
          </div>
          <div className="agentic-hero-actions">
            <button
              onClick={toggleMonitoring}
              className={`agentic-btn ${isMonitoring ? 'agentic-btn-danger' : 'agentic-btn-primary'}`}
            >
              {isMonitoring ? <XCircle size={20} /> : <CheckCircle size={20} />}
              {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
            <button onClick={resetSystem} className="agentic-btn agentic-btn-secondary">
              Reset
            </button>
          </div>
        </div>

        {/* Agent Status Cards */}
        <div className="agentic-cards">
          {[
            { name: 'Detection Agent', icon: Eye, status: agentStatus.detector, role: 'Packet Analysis' },
            { name: 'Analysis Agent', icon: Brain, status: agentStatus.analyzer, role: 'ML Classification' },
            { name: 'Response Agent', icon: Zap, status: agentStatus.responder, role: 'Threat Mitigation' }
          ].map((agent, idx) => {
            const Icon = agent.icon;
            return (
            <div key={idx} className="agentic-card">
              <div className="agentic-card-header">
                <Icon />
                <span className={`agentic-card-badge ${agent.status}`}>
                  {agent.status.toUpperCase()}
                </span>
              </div>
              <h3>{agent.name}</h3>
              <p>{agent.role}</p>
            </div>
          ); })}
        </div>

        {/* Stats */}
        <div className="agentic-stats">
          {[
            { label: 'Total Packets', value: stats.totalPackets, icon: Network, color: 'blue' },
            { label: 'Threats Detected', value: stats.threats, icon: AlertTriangle, color: 'red' },
            { label: 'Benign Traffic', value: stats.benign, icon: CheckCircle, color: 'green' },
            { label: 'Blocked', value: stats.blocked, icon: Shield, color: 'orange' }
          ].map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
            <div key={idx} className={`agentic-stat ${stat.color}`}>
              <div>
                <div className="agentic-stat-label">{stat.label}</div>
                <div className="agentic-stat-value">{stat.value}</div>
              </div>
              <StatIcon />
            </div>
          ); })}
        </div>

        {/* Charts */}
        <div className="agentic-charts">
          <div className="agentic-chart-box">
            <h3><TrendingUp size={20} /> Real-time Network Traffic</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={networkData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                <Legend />
                <Line type="monotone" dataKey="packets" stroke="#3b82f6" strokeWidth={2} name="Packets" />
                <Line type="monotone" dataKey="threats" stroke="#ef4444" strokeWidth={2} name="Threats" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="agentic-chart-box">
            <h3><Activity size={20} /> Threat Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              {threatDistribution.length > 0 ? (
                <PieChart>
                  <Pie
                    data={threatDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {threatDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
                </PieChart>
              ) : (
                <div className="agentic-chart-placeholder">No threats detected yet. Start monitoring to see distribution.</div>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="agentic-table-wrap">
          <h3><AlertTriangle size={20} /> Recent Threat Alerts ({alerts.length})</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="agentic-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Source IP</th>
                  <th>Dest IP</th>
                  <th>Port</th>
                  <th>Type</th>
                  <th>Confidence</th>
                  <th>Action</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert.id}>
                    <td>{alert.timestamp}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{alert.sourceIP}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{alert.destIP}</td>
                    <td>{alert.port}</td>
                    <td><span className="tag tag-threat">{alert.threatType}</span></td>
                    <td>{(alert.confidence * 100).toFixed(1)}%</td>
                    <td>
                      <span className={`tag ${alert.action === 'block' ? 'tag-block' : alert.action === 'alert' ? 'tag-alert' : 'tag-allow'}`}>
                        {alert.action.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <button type="button" onClick={() => setSelectedAlert(alert)} style={{ color: '#38bdf8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem' }}>
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {alerts.length === 0 && (
              <div className="agentic-empty">
                No alerts yet. {isMonitoring ? 'Monitoring network…' : 'Start monitoring to detect threats.'}
              </div>
            )}
          </div>
        </div>

        {/* Alert Detail Modal */}
        {selectedAlert && (
          <div className="agentic-modal-overlay" onClick={() => setSelectedAlert(null)}>
            <div className="agentic-modal" onClick={e => e.stopPropagation()} style={{ position: 'relative' }}>
              <button type="button" className="agentic-modal-close" onClick={() => setSelectedAlert(null)} aria-label="Close">
                <XCircle size={24} />
              </button>
              <h3>Alert Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem' }}>
                <div><strong>Timestamp:</strong> {selectedAlert.timestamp}</div>
                <div><strong>Threat Type:</strong> <span style={{ color: '#f87171' }}>{selectedAlert.threatType}</span></div>
                <div><strong>Source IP:</strong> {selectedAlert.sourceIP}</div>
                <div><strong>Destination IP:</strong> {selectedAlert.destIP}</div>
                <div><strong>Port:</strong> {selectedAlert.port}</div>
                <div><strong>Protocol:</strong> {selectedAlert.protocol}</div>
                <div><strong>ML Confidence:</strong> {(selectedAlert.confidence * 100).toFixed(2)}%</div>
                <div><strong>Action Taken:</strong> <span style={{ color: '#fcd34d' }}>{selectedAlert.action}</span></div>
              </div>
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(71,85,105,0.6)' }}>
                <strong>Agent Analysis:</strong>
                <p style={{ margin: '8px 0 0 0', color: 'rgba(255,255,255,0.65)' }}>{selectedAlert.reason}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgenticIDS;
