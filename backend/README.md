# SurakshaNetra Backend

## Overview
The SurakshaNetra backend is a Flask-based API server that provides cybersecurity threat intelligence and monitoring capabilities for the Indian cybersecurity landscape.

## Features
- **Real-time Threat Intelligence**: Automated collection from multiple cybersecurity sources
- **Incident Management**: Comprehensive incident tracking and analysis
- **Security Analytics**: Advanced analytics and reporting capabilities
- **Platform Integration**: Support for multiple threat intelligence platforms
- **ML-powered Analysis**: Machine learning models for threat classification

## Quick Start

### 1. Environment Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 2. Database Setup
```bash
python app.py  # This will create the database tables
```

### 3. Initialize Platform
```bash
python initialize_system.py
```

### 4. Start Server
```bash
python app.py
```

The API server will be available at `http://localhost:5000`

## API Endpoints

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/trends` - Threat trends analysis

### Incidents
- `GET /api/incidents/` - List all incidents
- `GET /api/incidents/<id>` - Get specific incident
- `POST /api/incidents/` - Create new incident

### Platforms
- `GET /api/platforms/` - List monitored platforms
- `POST /api/platforms/` - Add new platform

## Architecture
- **Flask**: Web framework
- **SQLAlchemy**: Database ORM
- **SQLite**: Database (development)
- **Scikit-learn**: Machine learning models
- **APScheduler**: Background task scheduling

## Security Features
- Input validation and sanitization
- SQL injection prevention
- CORS protection
- Rate limiting
- Secure headers

## Monitoring
The system continuously monitors various cybersecurity sources and automatically processes threat intelligence data to provide real-time insights.

## Support
For technical support or questions, please refer to the main project documentation.
