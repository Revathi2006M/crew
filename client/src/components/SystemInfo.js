import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Cpu, HardDrive, MemoryStick, Network, Activity, RefreshCw, Shield } from 'lucide-react';

const SystemInfo = () => {
  const [systemInfo, setSystemInfo] = useState({
    cpu_usage: 0,
    memory_usage: 0,
    disk_usage: 0,
    network_connections: 0,
    uptime: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSystemInfo();
    const interval = setInterval(loadSystemInfo, 3000); // Update every 3 seconds
    return () => clearInterval(interval);
  }, []);

  const loadSystemInfo = async () => {
    try {
      const response = await axios.get('/api/system-info');
      setSystemInfo(response.data);
    } catch (error) {
      console.error('Error loading system info:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatUptime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours}h ${minutes}m ${secs}s`;
  };

  const getUsageColor = (usage) => {
    if (usage >= 80) return '#ff4757';
    if (usage >= 60) return '#ffa502';
    return '#2ed573';
  };

  const getUsageStatus = (usage) => {
    if (usage >= 80) return 'Critical';
    if (usage >= 60) return 'Warning';
    return 'Normal';
  };

  return (
    <div className="system-container">
      <h1>System Information & Performance</h1>
      
      {/* System Stats Cards */}
      <div className="dashboard">
        <div className="stat-card" style={{ borderColor: getUsageColor(systemInfo.cpu_usage) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <Cpu size={24} />
            <h3>CPU Usage</h3>
          </div>
          <p className="value">{systemInfo.cpu_usage.toFixed(1)}%</p>
          <p className="change">Status: {getUsageStatus(systemInfo.cpu_usage)}</p>
        </div>
        
        <div className="stat-card" style={{ borderColor: getUsageColor(systemInfo.memory_usage) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <MemoryStick size={24} />
            <h3>Memory Usage</h3>
          </div>
          <p className="value">{systemInfo.memory_usage.toFixed(1)}%</p>
          <p className="change">Status: {getUsageStatus(systemInfo.memory_usage)}</p>
        </div>
        
        <div className="stat-card" style={{ borderColor: getUsageColor(systemInfo.disk_usage) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <HardDrive size={24} />
            <h3>Disk Usage</h3>
          </div>
          <p className="value">{systemInfo.disk_usage.toFixed(1)}%</p>
          <p className="change">Status: {getUsageStatus(systemInfo.disk_usage)}</p>
        </div>
        
        <div className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <Network size={24} />
            <h3>Network Connections</h3>
          </div>
          <p className="value">{systemInfo.network_connections}</p>
          <p className="change">Active connections</p>
        </div>
      </div>

      {/* Performance Indicators */}
      <div className="chart-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>System Performance Indicators</h3>
          <button 
            onClick={loadSystemInfo}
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
            Refresh
          </button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          {/* CPU Usage Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: 'white' }}>CPU Usage</span>
              <span style={{ color: 'white' }}>{systemInfo.cpu_usage.toFixed(1)}%</span>
            </div>
            <div style={{ 
              width: '100%', 
              height: '20px', 
              background: 'rgba(255,255,255,0.1)', 
              borderRadius: '10px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${systemInfo.cpu_usage}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${getUsageColor(systemInfo.cpu_usage)}, ${getUsageColor(systemInfo.cpu_usage)}80)`,
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>

          {/* Memory Usage Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: 'white' }}>Memory Usage</span>
              <span style={{ color: 'white' }}>{systemInfo.memory_usage.toFixed(1)}%</span>
            </div>
            <div style={{ 
              width: '100%', 
              height: '20px', 
              background: 'rgba(255,255,255,0.1)', 
              borderRadius: '10px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${systemInfo.memory_usage}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${getUsageColor(systemInfo.memory_usage)}, ${getUsageColor(systemInfo.memory_usage)}80)`,
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>

          {/* Disk Usage Bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ color: 'white' }}>Disk Usage</span>
              <span style={{ color: 'white' }}>{systemInfo.disk_usage.toFixed(1)}%</span>
            </div>
            <div style={{ 
              width: '100%', 
              height: '20px', 
              background: 'rgba(255,255,255,0.1)', 
              borderRadius: '10px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${systemInfo.disk_usage}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${getUsageColor(systemInfo.disk_usage)}, ${getUsageColor(systemInfo.disk_usage)}80)`,
                transition: 'width 0.3s ease'
              }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* System Details */}
      <div className="chart-container">
        <h3>System Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            padding: '20px', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Activity size={20} />
              <strong style={{ color: 'white' }}>Uptime</strong>
            </div>
            <p style={{ color: 'white', margin: 0, fontSize: '1.2rem' }}>
              {formatUptime(systemInfo.uptime)}
            </p>
          </div>

          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            padding: '20px', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Network size={20} />
              <strong style={{ color: 'white' }}>Network Status</strong>
            </div>
            <p style={{ color: '#2ed573', margin: 0, fontSize: '1.2rem' }}>
              ✅ Online
            </p>
          </div>

          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            padding: '20px', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Cpu size={20} />
              <strong style={{ color: 'white' }}>AI Model</strong>
            </div>
            <p style={{ color: '#00d4ff', margin: 0, fontSize: '1.2rem' }}>
              🧠 Active
            </p>
          </div>

          <div style={{ 
            background: 'rgba(255,255,255,0.05)', 
            padding: '20px', 
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <Shield size={20} />
              <strong style={{ color: 'white' }}>Security Status</strong>
            </div>
            <p style={{ color: '#2ed573', margin: 0, fontSize: '1.2rem' }}>
              🛡️ Protected
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemInfo;
