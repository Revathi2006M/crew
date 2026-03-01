import React, { useState } from 'react';
import axios from 'axios';
import { Zap, Shield, Loader2, Activity } from 'lucide-react';

const ATTACK_TYPES = [
  { id: 'DDoS', label: 'DDoS', icon: '🌊', color: '#ff4757', desc: 'Flood traffic simulation' },
  { id: 'Port_Scan', label: 'Port Scan', icon: '🔍', color: '#ffa502', desc: 'Reconnaissance scan' },
  { id: 'Brute_Force', label: 'Brute Force', icon: '🔨', color: '#ff6b35', desc: 'Credential attack' },
  { id: 'Malware', label: 'Malware', icon: '🦠', color: '#ff3838', desc: 'Malicious payload' },
  { id: 'Data_Exfiltration', label: 'Data Exfiltration', icon: '📤', color: '#ff1744', desc: 'Data theft pattern' },
];

const AttackSimulator = () => {
  const [loading, setLoading] = useState(null);
  const [lastTriggered, setLastTriggered] = useState(null);
  const [intensity, setIntensity] = useState('medium');

  const triggerAttack = async (attackType) => {
    setLoading(attackType);
    setLastTriggered(null);
    try {
      await axios.post('/api/simulate-attack', {
        attack_type: attackType,
        intensity,
      });
      setLastTriggered({ type: attackType, time: new Date().toLocaleTimeString() });
    } catch (err) {
      console.error('Attack simulation failed:', err);
      setLastTriggered({ type: attackType, error: true });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="attack-simulator">
      <h1>Real-Time Attack Simulator</h1>
      <p className="attack-sim-desc">
        Trigger simulated attack traffic to test the IDS detection system. Events stream in real-time via WebSocket.
      </p>

      {/* Intensity selector */}
      <div className="intensity-selector">
        <label>Intensity:</label>
        <select value={intensity} onChange={(e) => setIntensity(e.target.value)}>
          <option value="low">Low (5 packets)</option>
          <option value="medium">Medium (15 packets)</option>
          <option value="high">High (30 packets)</option>
        </select>
      </div>

      {/* Attack buttons */}
      <div className="attack-buttons">
        {ATTACK_TYPES.map(({ id, label, icon, color, desc }) => (
          <button
            key={id}
            className="attack-btn"
            onClick={() => triggerAttack(id)}
            disabled={loading !== null}
            style={{
              '--attack-color': color,
              opacity: loading && loading !== id ? 0.5 : 1,
            }}
          >
            {loading === id ? (
              <Loader2 size={28} className="spin" />
            ) : (
              <span className="attack-icon">{icon}</span>
            )}
            <span className="attack-label">{label}</span>
            <span className="attack-desc">{desc}</span>
          </button>
        ))}
      </div>

      {/* Status */}
      {lastTriggered && (
        <div className={`sim-status ${lastTriggered.error ? 'error' : 'success'}`}>
          {lastTriggered.error ? (
            <>❌ Failed to trigger attack. Ensure the backend is running on port 5000.</>
          ) : (
            <>
              <Activity size={18} />
              Simulated <strong>{lastTriggered.type}</strong> at {lastTriggered.time}. Check Dashboard & Alerts for real-time updates.
            </>
          )}
        </div>
      )}

      <div className="sim-info">
        <Shield size={20} />
        <span>Simulated traffic appears on the Dashboard feed, Alerts page, and Network Logs. No real network traffic is generated.</span>
      </div>
    </div>
  );
};

export default AttackSimulator;
