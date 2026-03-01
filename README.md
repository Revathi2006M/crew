# 🛡️ Network Intrusion Detection System (NIDS)

An AI-powered Network Intrusion Detection System with real-time monitoring, threat detection, and a modern web interface.

## 🌟 Features

- **Real-time Network Monitoring**: Live packet analysis and traffic monitoring
- **AI-Powered Detection**: Machine learning algorithms for anomaly detection
- **Threat Classification**: Automatic categorization of network threats
- **Modern Dashboard**: Beautiful, responsive web interface with real-time updates
- **Security Alerts**: Instant notifications for detected threats
- **System Monitoring**: CPU, memory, and network performance tracking
- **WebSocket Integration**: Real-time data streaming to the frontend

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Installation & Running

1. **Install all dependencies**:
   ```bash
   npm run install-all
   ```

2. **Start the application**:
   ```bash
   npm run dev
   ```

   This will start both the Flask backend (port 5000) and React frontend (port 3000).

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Alternative: Manual Setup

**Backend (Flask)**:
```bash
cd server
pip install -r requirements.txt
python app.py
```

**Frontend (React)**:
```bash
cd client
npm install
npm start
```

## 📁 Project Structure

```
network-intrusion-detection-system/
├── server/
│   ├── app.py                 # Flask backend with AI detection
│   ├── requirements.txt       # Python dependencies
│   └── network_monitoring.db  # SQLite database (auto-created)
├── client/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Dashboard.js   # Main dashboard
│   │   │   ├── NetworkLogs.js # Network traffic logs
│   │   │   ├── Alerts.js      # Security alerts
│   │   │   └── SystemInfo.js  # System monitoring
│   │   ├── App.js            # Main React app
│   │   └── App.css           # Styling
│   └── package.json          # Node.js dependencies
├── package.json              # Root package.json with scripts
└── README.md                 # This file
```

## 🔧 API Endpoints

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/network-logs` - Get network traffic logs
- `GET /api/alerts` - Get security alerts
- `GET /api/system-info` - Get system performance data

### AI Model
- `POST /api/train-model` - Train the intrusion detection model

### WebSocket Events
- `network_packet` - Real-time network packet data
- `security_alert` - Security threat alerts
- `stats_update` - System statistics updates

## 🤖 AI Detection Features

The system uses machine learning for:

- **Anomaly Detection**: Isolation Forest algorithm for detecting unusual network patterns
- **Risk Scoring**: 0-100 risk score for each network packet
- **Threat Classification**: Automatic categorization of threats:
  - DDoS attacks
  - Port scanning
  - Malware detection
  - Brute force attempts
  - Data exfiltration

## 🎨 Dashboard Features

- **Real-time Network Feed**: Live stream of network packets
- **Risk Score Trends**: Historical risk score visualization
- **Threat Distribution**: Pie charts showing threat types
- **System Performance**: CPU, memory, and disk usage monitoring
- **Security Alerts**: Detailed alert management
- **Network Logs**: Comprehensive traffic logging

## 🔒 Security Features

- Real-time packet analysis
- AI-based anomaly detection
- Automatic threat classification
- Risk scoring and alerting
- Historical data analysis
- System performance monitoring

## 🛠️ Technologies Used

### Backend
- **Flask**: Web framework
- **Flask-SocketIO**: Real-time communication
- **scikit-learn**: Machine learning
- **SQLite**: Database
- **scapy**: Network packet manipulation
- **psutil**: System monitoring

### Frontend
- **React**: UI framework
- **Socket.IO Client**: Real-time data
- **Recharts**: Data visualization
- **Lucide React**: Icons
- **Axios**: HTTP client

## 📊 Monitoring & Alerts

The system continuously monitors:
- Network packet flows
- System resource usage
- Anomalous network behavior
- Security threats and attacks

Alerts are generated for:
- High-risk network activities
- System resource exhaustion
- Suspicious traffic patterns
- Potential security breaches

## 🚀 Deployment

For production deployment:

1. Build the React frontend:
   ```bash
   npm run build
   ```

2. Configure environment variables
3. Set up a production database
4. Configure reverse proxy (nginx)
5. Set up SSL certificates
6. Deploy using Docker or traditional hosting

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Review existing issues
3. Create a new issue with detailed information

---

**Built with ❤️ using AI and modern web technologies**
