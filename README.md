# 🛡️ SurakshaNetra - Cybersecurity Threat Intelligence Platform

A comprehensive web-based platform for real-time monitoring and analysis of cyber incidents pertaining to Indian Cyber Space.

## 🎯 Project Overview

SurakshaNetra provides real-time feeds of cyber incidents related to Indian Cyber Space with geographic tracking and live monitoring capabilities, helping NCIIPC and stakeholders take necessary actions to mitigate risks to Critical Information Infrastructure (CIIs).

## ✨ Core Features

### 📊 **Dashboard & Analytics**
- **Real-Time Dashboard**: Live threat intelligence with interactive charts
- **Geographic Mapping**: Visual representation of incidents across India
- **Sector Analysis**: Breakdown by Banking, Healthcare, Government, IT sectors
- **Severity Tracking**: Critical, High, Medium, Low threat classification

### 🔍 **Security Scanner**
- **Website Security Analysis**: Comprehensive security assessment tool
- **SSL Certificate Validation**: Certificate health and expiration monitoring
- **Security Headers Check**: HTTP security headers analysis
- **PDF Report Generation**: Professional security reports with recommendations
- **Vulnerability Detection**: Common security issues identification

### 👨‍💻 **Ethical Hacker Marketplace**
- **Professional Network**: Connect with certified ethical hackers in India
- **Service Categories**: Penetration testing, vulnerability assessment, security audits
- **Project Management**: Budget ranges, timeline tracking, communication tools
- **Email Notifications**: Automated project inquiry and confirmation system

### 📋 **Incident Management**
- **Comprehensive Reports**: Detailed incident tracking and analysis
- **Source Attribution**: Links to original cybersecurity news sources
- **Export Capabilities**: CSV, JSON, HTML report generation
- **Advanced Filtering**: Search by severity, sector, location, time range

### 🌐 **Data Collection**
- **Multi-Source Intelligence**: Automated data collection from various platforms
- **Real-Time Updates**: Continuous monitoring and incident detection
- **Location Extraction**: Automatic geographic data extraction
- **Threat Classification**: ML-based incident categorization

## 🚀 Quick Start

### Prerequisites
- **Python 3.8+** (Recommended: Python 3.12)
- **Node.js 16+** (Recommended: Node.js 20)
- **npm** or **yarn**

### Installation

#### 1. Clone the Repository
```bash
git clone <repository-url>
cd SurakshaNetra
```

#### 2. Backend Setup
```bash
cd backend
pip install Flask Flask-CORS Flask-SQLAlchemy requests python-dotenv
python app.py
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

#### 4. Initialize System (Optional)
```bash
cd backend
python initialize_data.py
```

### 🌐 Access the Application
- **Frontend**: http://localhost:3000 (or http://localhost:3001)
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/

## 🛠️ Technology Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: SQLite (Development) / PostgreSQL (Production)
- **APIs**: RESTful API architecture
- **Security**: CORS enabled, input validation
- **Email**: SMTP integration for notifications

### Frontend
- **Framework**: React.js
- **Styling**: Tailwind CSS
- **Charts**: Chart.js / Recharts
- **PDF Generation**: jsPDF
- **HTTP Client**: Axios/Fetch API

### Features
- **Real-time Updates**: WebSocket connections
- **Responsive Design**: Mobile-first approach
- **Dark Mode**: Theme switching capability
- **Export Functions**: PDF, CSV, JSON exports

## 📊 Database Schema

### Core Tables
- **Incidents**: Cybersecurity incident records
- **Platforms**: Data source platforms
- **Sectors**: Industry sector classifications

### Key Fields
- **Geographic Data**: City, State, Country, Coordinates
- **Threat Intelligence**: Severity, APT groups, IOCs
- **Source Attribution**: Platform, URL, verification status
- **Temporal Data**: Creation, update, discovery timestamps

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the backend directory:
```env
DATABASE_URL=sqlite:///cyber_incidents.db
SECRET_KEY=your-secret-key-here
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Frontend Configuration
Update API endpoints in `frontend/src/config.js` if needed:
```javascript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
```

## 🎮 Usage Guide

### Dashboard
1. **Overview**: View real-time threat statistics
2. **Charts**: Analyze trends by sector, severity, geography
3. **Filters**: Customize data views by time range and criteria

### Security Scanner
1. **Enter URL**: Input website URL for analysis
2. **Run Scan**: Choose Quick Check or Full Scan
3. **View Results**: Review security assessment and recommendations
4. **Download Report**: Generate PDF report for documentation

### Ethical Hacker Marketplace
1. **Browse Profiles**: View certified ethical hacker profiles
2. **Filter Services**: Search by specialization, location, rate
3. **Contact Hackers**: Submit project requirements
4. **Receive Notifications**: Get email confirmations and responses

### Reports
1. **Browse Incidents**: View comprehensive incident database
2. **Filter & Search**: Find specific incidents by criteria
3. **Export Data**: Download reports in various formats
4. **View Sources**: Access original cybersecurity news sources

## 🚨 Troubleshooting

### Common Issues

#### Backend Not Starting
```bash
# Check Python version
python --version

# Install dependencies
pip install -r requirements.txt

# Check port availability
netstat -an | findstr :5000
```

#### Frontend Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version
```

#### Database Issues
```bash
# Reset database
rm backend/cyber_incidents.db
python backend/initialize_data.py
```

## 📈 Project Status

### Current Version: 2.1.0
- ✅ **Backend API**: Fully functional with 10+ endpoints
- ✅ **Frontend UI**: Complete React application with all features
- ✅ **Database**: 312+ sample incidents loaded
- ✅ **Security Scanner**: Professional-grade website analysis
- ✅ **Marketplace**: Ethical hacker platform with email integration
- ✅ **Reports**: Comprehensive incident management system

### Recent Updates
- **Fixed**: Import errors and dependency issues
- **Enhanced**: Security scanner with PDF reports
- **Added**: Ethical hacker marketplace with email notifications
- **Improved**: Dashboard analytics and visualizations
- **Optimized**: Database queries and API performance

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Make changes and test thoroughly
4. Submit pull request with detailed description

### Code Standards
- **Python**: Follow PEP 8 guidelines
- **JavaScript**: Use ES6+ features and React best practices
- **Documentation**: Update README and inline comments
- **Testing**: Add tests for new features

## 📞 Support

### Technical Support
- **Documentation**: Check SETUP.md for detailed instructions
- **Issues**: Report bugs via GitHub issues
- **Questions**: Contact development team

### Deployment
- **Development**: Use built-in servers (Flask dev server, React dev server)
- **Production**: Deploy with Gunicorn, Nginx, and production database
- **Cloud**: Compatible with AWS, Azure, Google Cloud platforms

---

**🛡️ SurakshaNetra - Securing India's Cyber Space**

*Developed for cybersecurity threat intelligence and incident monitoring*
