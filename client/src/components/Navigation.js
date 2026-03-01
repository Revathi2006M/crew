import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Activity, 
  AlertTriangle, 
  Monitor, 
  Zap,
  Brain
} from 'lucide-react';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/agentic', label: 'Agentic AI IDS', icon: Brain },
    { path: '/simulator', label: 'Attack Simulator', icon: Zap },
    { path: '/logs', label: 'Network Logs', icon: Activity },
    { path: '/alerts', label: 'Security Alerts', icon: AlertTriangle },
    { path: '/system', label: 'System Info', icon: Monitor },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>🛡️ Agent Shield</h1>
        <p>Agentic Network Intrusion Detection System</p>
      </div>
      
      <ul className="nav-menu">
        {navItems.map(({ path, label, icon: Icon }) => (
          <li key={path} className="nav-item">
            <Link 
              to={path} 
              className={`nav-link ${location.pathname === path ? 'active' : ''}`}
            >
              <Icon className="nav-icon" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navigation;
