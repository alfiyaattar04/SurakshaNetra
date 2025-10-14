# 🚀 SurakshaNetra Quick Start

## ⚡ 3-Minute Setup

### 1. Prerequisites Check
```bash
python --version  # Should be 3.8+
node --version    # Should be 16+
```

### 2. Start Backend (Terminal 1)
```bash
cd backend
pip install Flask Flask-CORS Flask-SQLAlchemy requests python-dotenv
python app.py
```
✅ Backend running at: http://localhost:5000

### 3. Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm start
```
✅ Frontend running at: http://localhost:3000

## 🎯 Quick Access

| Feature | URL | Description |
|---------|-----|-------------|
| **Dashboard** | http://localhost:3000 | Main analytics dashboard |
| **Security Scanner** | http://localhost:3000/security-scanner | Website security analysis |
| **Reports** | http://localhost:3000/reports | Incident reports and data |
| **Marketplace** | http://localhost:3000/ethical-hackers | Ethical hacker services |
| **API Health** | http://localhost:5000/health | Backend status check |

## 🔧 Common Commands

### Backend
```bash
# Start server
python app.py

# Reset system
rm cyber_incidents.db && python initialize_data.py

# Check API
curl http://localhost:5000/health
```

### Frontend
```bash
# Start development server
npm start

# Build for production
npm run build

# Clear cache and reinstall
rm -rf node_modules && npm install
```

## 🚨 Quick Fixes

### Backend Not Starting
```bash
cd backend
pip install Flask Flask-CORS Flask-SQLAlchemy requests python-dotenv
python app.py
```

### Frontend Not Starting
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Port Conflicts
```bash
# Use different ports
PORT=3001 npm start  # Frontend
# Backend always uses port 5000
```

## 🎮 Test Features

### 1. Dashboard
- View threat statistics
- Check interactive charts
- Monitor recent incidents

### 2. Security Scanner
- Enter URL: `https://example.com`
- Click "Full Scan"
- Download PDF report

### 3. Ethical Hackers
- Browse hacker profiles
- Filter by specialization
- Test contact form

### 4. Reports
- View incident database
- Export data (CSV/JSON)
- Filter by criteria

## ✅ Success Indicators

- ✅ Backend: JSON response at http://localhost:5000
- ✅ Frontend: Dashboard loads with charts
- ✅ Database: 312 sample incidents loaded
- ✅ Features: All navigation links work

## 🆘 Need Help?

1. **Check logs** in terminal for error messages
2. **Verify ports**: Backend (5000), Frontend (3000/3001)
3. **Review SETUP.md** for detailed troubleshooting
4. **Test step-by-step** following this guide

---

**🛡️ SurakshaNetra Ready in 3 Minutes!**
