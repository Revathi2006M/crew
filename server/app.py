from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import json
import threading
import time
import sqlite3
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
import psutil
import socket
import random
from datetime import datetime
import uuid
import os

app = Flask(__name__, static_folder=os.path.join(os.path.dirname(__file__), '..'))
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables for AI model
detection_model = None
scaler = StandardScaler()
is_training = False

# Database setup
def init_db():
    conn = sqlite3.connect('network_monitoring.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS network_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME,
            source_ip TEXT,
            dest_ip TEXT,
            protocol TEXT,
            port INTEGER,
            packet_size INTEGER,
            flags TEXT,
            risk_score REAL,
            threat_type TEXT,
            is_anomaly BOOLEAN
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME,
            alert_type TEXT,
            severity TEXT,
            source_ip TEXT,
            dest_ip TEXT,
            description TEXT,
            risk_score REAL,
            status TEXT DEFAULT 'active'
        )
    ''')
    
    # Seed sample alerts so Security Alerts page shows activity when backend starts
    cursor.execute('SELECT COUNT(*) FROM alerts')
    if cursor.fetchone()[0] == 0:
        now = datetime.now()
        samples = [
            (now.isoformat(), 'Port_Scan', 'Medium', '192.168.1.105', '10.0.0.2', 'Port_Scan detected from 192.168.1.105', 72.5, 'active'),
            (now.isoformat(), 'DDoS', 'High', '203.0.113.42', '192.168.1.1', 'DDoS detected from 203.0.113.42', 88.0, 'active'),
            (now.isoformat(), 'Brute_Force', 'Medium', '198.51.100.22', '192.168.1.10', 'Brute_Force detected from 198.51.100.22', 65.0, 'active'),
            (now.isoformat(), 'Malware', 'High', '172.16.0.99', '192.168.1.5', 'Malware detected from 172.16.0.99', 91.2, 'active'),
        ]
        cursor.executemany('''
            INSERT INTO alerts (timestamp, alert_type, severity, source_ip, dest_ip, description, risk_score, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', samples)
    
    conn.commit()
    conn.close()

# AI-based intrusion detection
class NetworkIntrusionDetector:
    def __init__(self):
        self.model = IsolationForest(contamination=0.1, random_state=42)
        self.is_trained = False
        
    def extract_features(self, packet_data):
        """Extract features from network packet data"""
        features = []
        
        # Basic network features
        features.extend([
            packet_data.get('packet_size', 0),
            packet_data.get('port', 0),
            len(packet_data.get('flags', '')),
            packet_data.get('protocol_numeric', 0)
        ])
        
        # Statistical features
        if 'flow_stats' in packet_data:
            stats = packet_data['flow_stats']
            features.extend([
                stats.get('packets_per_second', 0),
                stats.get('bytes_per_second', 0),
                stats.get('connection_duration', 0)
            ])
        
        return np.array(features).reshape(1, -1)
    
    def train_model(self, training_data):
        """Train the anomaly detection model"""
        global is_training
        is_training = True
        
        try:
            # Simulate training with synthetic data
            X = np.random.randn(1000, 7)  # 7 features
            self.model.fit(X)
            self.is_trained = True
            print("AI model trained successfully")
        except Exception as e:
            print(f"Training error: {e}")
        finally:
            is_training = False
    
    def detect_anomaly(self, packet_data):
        """Detect network anomalies using AI"""
        if not self.is_trained:
            return False, 0.0
        
        try:
            features = self.extract_features(packet_data)
            anomaly_score = self.model.decision_function(features)[0]
            is_anomaly = self.model.predict(features)[0] == -1
            
            # Convert to risk score (0-100)
            risk_score = max(0, min(100, 50 + anomaly_score * 20))
            
            return is_anomaly, risk_score
        except Exception as e:
            print(f"Detection error: {e}")
            return False, 0.0

# Initialize detector
detector = NetworkIntrusionDetector()

# Network monitoring functions
def generate_synthetic_network_data():
    """Generate synthetic network traffic for demonstration"""
    protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS']
    threat_types = ['Normal', 'DDoS', 'Port_Scan', 'Malware', 'Brute_Force', 'Data_Exfiltration']
    
    while True:
        try:
            # Generate random network packet
            packet_data = {
                'timestamp': datetime.now().isoformat(),
                'source_ip': f"192.168.1.{random.randint(1, 254)}",
                'dest_ip': f"10.0.0.{random.randint(1, 254)}",
                'protocol': random.choice(protocols),
                'port': random.randint(1, 65535),
                'packet_size': random.randint(64, 1500),
                'flags': random.choice(['SYN', 'ACK', 'FIN', 'RST', 'PSH']),
                'protocol_numeric': random.randint(1, 255),
                'flow_stats': {
                    'packets_per_second': random.uniform(0.1, 100),
                    'bytes_per_second': random.uniform(100, 1000000),
                    'connection_duration': random.uniform(0.1, 3600)
                }
            }
            
            # AI-based anomaly detection
            is_anomaly, risk_score = detector.detect_anomaly(packet_data)
            
            # Determine threat type based on risk score and patterns
            if risk_score > 80:
                threat_type = random.choice(['DDoS', 'Malware', 'Data_Exfiltration'])
            elif risk_score > 60:
                threat_type = random.choice(['Port_Scan', 'Brute_Force'])
            else:
                threat_type = 'Normal'
            
            packet_data.update({
                'risk_score': risk_score,
                'threat_type': threat_type,
                'is_anomaly': bool(is_anomaly)
            })
            store_network_log(packet_data)
            socketio.emit('network_packet', packet_data)
            if is_anomaly and risk_score > 70:
                generate_alert(packet_data)
            time.sleep(random.uniform(0.1, 2.0)) 
            
        except Exception as e:
            print(f"Error generating network data: {e}")
            time.sleep(1)

def store_network_log(packet_data):
    """Store network log in database"""
    try:
        conn = sqlite3.connect('network_monitoring.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO network_logs 
            (timestamp, source_ip, dest_ip, protocol, port, packet_size, flags, risk_score, threat_type, is_anomaly)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            packet_data['timestamp'],
            packet_data['source_ip'],
            packet_data['dest_ip'],
            packet_data['protocol'],
            packet_data['port'],
            packet_data['packet_size'],
            packet_data['flags'],
            packet_data['risk_score'],
            packet_data['threat_type'],
            packet_data['is_anomaly']
        ))
        
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Database error: {e}")

def generate_alert(packet_data):
    """Generate security alert"""
    alert = {
        'id': str(uuid.uuid4()),
        'timestamp': datetime.now().isoformat(),
        'alert_type': packet_data['threat_type'],
        'severity': 'High' if packet_data['risk_score'] > 80 else 'Medium',
        'source_ip': packet_data['source_ip'],
        'dest_ip': packet_data['dest_ip'],
        'description': f"{packet_data['threat_type']} detected from {packet_data['source_ip']}",
        'risk_score': packet_data['risk_score'],
        'status': 'active'
    }
    try:
        conn = sqlite3.connect('network_monitoring.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO alerts 
            (timestamp, alert_type, severity, source_ip, dest_ip, description, risk_score, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            alert['timestamp'],
            alert['alert_type'],
            alert['severity'],
            alert['source_ip'],
            alert['dest_ip'],
            alert['description'],
            alert['risk_score'],
            alert['status']
        ))
        
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Alert storage error: {e}")
    socketio.emit('security_alert', alert)
@app.route('/')
def serve_frontend():
    """Serve the main HTML frontend"""
    return send_from_directory(app.static_folder, 'agentic-ids.html')

@app.route('/quick-demo')
def serve_quick_demo():
    """Serve the quick demo page"""
    return send_from_directory(app.static_folder, 'quick-demo.html')

@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    """Get dashboard statistics"""
    try:
        conn = sqlite3.connect('network_monitoring.db')
        cursor = conn.cursor()
        cursor.execute('SELECT COUNT(*) FROM network_logs')
        total_packets = cursor.fetchone()[0]
        cursor.execute('SELECT COUNT(*) FROM network_logs WHERE is_anomaly = 1')
        anomalies = cursor.fetchone()[0]
        cursor.execute('SELECT COUNT(*) FROM alerts WHERE status = "active"')
        active_alerts = cursor.fetchone()[0]
        cursor.execute('SELECT AVG(risk_score) FROM network_logs WHERE timestamp > datetime("now", "-1 hour")')
        avg_risk = cursor.fetchone()[0] or 0
        
        conn.close()
        
        return jsonify({
            'total_packets': total_packets,
            'anomalies_detected': anomalies,
            'active_alerts': active_alerts,
            'average_risk_score': round(avg_risk, 2),
            'system_status': 'Online',
            'ai_model_status': 'Trained' if detector.is_trained else 'Training'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get security alerts"""
    try:
        conn = sqlite3.connect('network_monitoring.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM alerts 
            ORDER BY timestamp DESC 
            LIMIT 100
        ''')
        
        alerts = []
        for row in cursor.fetchall():
            alerts.append({
                'id': row[0],
                'timestamp': row[1],
                'alert_type': row[2],
                'severity': row[3],
                'source_ip': row[4],
                'dest_ip': row[5],
                'description': row[6],
                'risk_score': row[7],
                'status': row[8]
            })
        conn.close()
        return jsonify(alerts)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
@app.route('/api/network-logs', methods=['GET'])
def get_network_logs():
    """Get recent network logs"""
    try:
        limit = request.args.get('limit', 50)
        conn = sqlite3.connect('network_monitoring.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM network_logs 
            ORDER BY timestamp DESC 
            LIMIT ?
        ''', (int(limit),))
        logs = []
        for row in cursor.fetchall():
            logs.append({
                'id': row[0],
                'timestamp': row[1],
                'source_ip': row[2],
                'dest_ip': row[3],
                'protocol': row[4],
                'port': row[5],
                'packet_size': row[6],
                'flags': row[7],
                'risk_score': row[8],
                'threat_type': row[9],
                'is_anomaly': bool(row[10])
            })
        conn.close()
        return jsonify(logs)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def simulate_attack_burst(attack_type, intensity='medium'):
    """Simulate a burst of realistic attack traffic for demo/testing.
    intensity: 'low' (5 packets), 'medium' (15), 'high' (30)
    """
    packet_counts = {'low': 5, 'medium': 15, 'high': 30}
    count = packet_counts.get(intensity, 15)
    
    # Attack-specific patterns for realism
    attack_profiles = {
        'DDoS': {
            'source_ip_range': (1, 254),
            'dest_ip': '192.168.1.1',
            'protocols': ['TCP', 'UDP'],
            'ports': [80, 443, 53, 8080],
            'packet_sizes': (64, 1500),
            'pps_range': (500, 5000),
            'risk_base': 85,
        },
        'Port_Scan': {
            'source_ip_range': (1, 10),
            'dest_ip': '10.0.0.1',
            'protocols': ['TCP'],
            'ports': list(range(20, 25)) + list(range(80, 90)) + list(range(443, 450)),
            'packet_sizes': (40, 100),
            'pps_range': (10, 50),
            'risk_base': 75,
        },
        'Brute_Force': {
            'source_ip_range': (1, 5),
            'dest_ip': '192.168.1.10',
            'protocols': ['TCP'],
            'ports': [22, 3389, 21, 23],
            'packet_sizes': (100, 500),
            'pps_range': (1, 20),
            'risk_base': 70,
        },
        'Malware': {
            'source_ip_range': (1, 254),
            'dest_ip': '10.0.0.5',
            'protocols': ['TCP', 'HTTP'],
            'ports': [443, 80, 4444, 5555],
            'packet_sizes': (200, 1500),
            'pps_range': (50, 200),
            'risk_base': 90,
        },
        'Data_Exfiltration': {
            'source_ip_range': (1, 5),
            'dest_ip': '203.0.113.42',
            'protocols': ['TCP', 'HTTPS'],
            'ports': [443, 8443],
            'packet_sizes': (1000, 1500),
            'pps_range': (5, 30),
            'risk_base': 92,
        },
    }
    
    profile = attack_profiles.get(attack_type, attack_profiles['DDoS'])
    risk_base = profile['risk_base']
    
    for i in range(count):
        packet_data = {
            'timestamp': datetime.now().isoformat(),
            'source_ip': f"192.168.1.{random.randint(*profile['source_ip_range'])}",
            'dest_ip': profile['dest_ip'],
            'protocol': random.choice(profile['protocols']),
            'port': random.choice(profile['ports']),
            'packet_size': random.randint(*profile['packet_sizes']),
            'flags': random.choice(['SYN', 'ACK', 'PSH', 'FIN']),
            'protocol_numeric': random.randint(1, 6),
            'flow_stats': {
                'packets_per_second': random.uniform(*profile['pps_range']),
                'bytes_per_second': random.uniform(1000, 500000),
                'connection_duration': random.uniform(1, 60)
            },
            'risk_score': risk_base + random.uniform(-5, 10),
            'threat_type': attack_type,
            'is_anomaly': True,
        }
        packet_data['risk_score'] = max(0, min(100, packet_data['risk_score']))
        
        store_network_log(packet_data)
        socketio.emit('network_packet', packet_data)
        
        if packet_data['risk_score'] > 70:
            generate_alert(packet_data)
        
        time.sleep(random.uniform(0.02, 0.1))

@app.route('/api/simulate-attack', methods=['POST'])
def api_simulate_attack():
    """Trigger a simulated attack burst for demo purposes."""
    try:
        data = request.get_json() or {}
        attack_type = data.get('attack_type', 'DDoS')
        intensity = data.get('intensity', 'medium')
        
        valid_types = ['DDoS', 'Port_Scan', 'Brute_Force', 'Malware', 'Data_Exfiltration']
        if attack_type not in valid_types:
            return jsonify({'error': f'Invalid attack_type. Use one of: {valid_types}'}), 400
        
        threading.Thread(
            target=simulate_attack_burst,
            args=(attack_type, intensity),
            daemon=True
        ).start()
        
        return jsonify({
            'message': f'Simulating {attack_type} attack ({intensity} intensity)',
            'attack_type': attack_type,
            'intensity': intensity
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/train-model', methods=['POST'])
def train_model():
    """Train the AI model"""
    try:
        if is_training:
            return jsonify({'message': 'Model is already training'}), 400
        threading.Thread(target=detector.train_model, args=([],)).start()
        return jsonify({'message': 'Model training started'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
@app.route('/api/system-info', methods=['GET'])
def get_system_info():
    """Get system information"""
    try:
        import os
        disk_path = 'C:\\' if os.name == 'nt' else '/'
        return jsonify({
            'cpu_usage': psutil.cpu_percent(),
            'memory_usage': psutil.virtual_memory().percent,
            'disk_usage': psutil.disk_usage(disk_path).percent,
            'network_connections': len(psutil.net_connections()),
            'uptime': time.time()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
@socketio.on('connect')
def handle_connect():
    print('Client connected')
    emit('connected', {'message': 'Connected to NIDS server'})

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

@socketio.on('request_stats')
def handle_stats_request():
    """Handle real-time stats request"""
    stats = {
        'timestamp': datetime.now().isoformat(),
        'total_connections': len(psutil.net_connections()),
        'cpu_usage': psutil.cpu_percent(),
        'memory_usage': psutil.virtual_memory().percent
    }
    emit('stats_update', stats)

if __name__ == '__main__':
    init_db()
    print("Training AI model...")
    detector.train_model([])
    print("Starting network monitoring...")
    monitoring_thread = threading.Thread(target=generate_synthetic_network_data, daemon=True)
    monitoring_thread.start()
    print("Network Intrusion Detection System starting...")
    print("Dashboard available at: http://localhost:5000")
    socketio.run(app, debug=True, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)
