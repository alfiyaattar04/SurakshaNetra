# SurakshaNetra Setup Guide

## Prerequisites

- **Python 3.8+** (Recommended: Python 3.12)
- **Node.js 16+** (Recommended: Node.js 20)
- **npm** or **yarn**
- **Git** (for cloning repository)

## Quick Installation

### Method 1: Simple Setup (Recommended)

```bash
# 1. Clone repository
git clone <repository-url>
cd SurakshaNetra

# 2. Backend setup
cd backend
pip install Flask Flask-CORS Flask-SQLAlchemy requests python-dotenv
python app.py

# 3. Frontend setup (new terminal)
cd frontend
npm install
npm start
```

### Method 2: Complete Installation

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd SurakshaNetra
```

#### 2. Backend Setup

```bash
cd backend

# Create virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

# Install essential dependencies
pip install Flask==3.0.0 Flask-CORS==4.0.0 Flask-SQLAlchemy==3.1.1 requests==2.31.0 python-dotenv==1.0.0

# Optional: Install all dependencies
# pip install -r requirements.txt

# Start the backend server
python app.py
```

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

#### 4. System Initialization (Optional)

```bash
cd backend
python initialize_data.py
```

## Access Points

- **Frontend Application**: http://localhost:3000 (or http://localhost:3001)
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## Configuration

### Backend Environment (.env)

Create `.env` file in backend directory:

```env
DATABASE_URL=sqlite:///cyber_incidents.db
SECRET_KEY=your-secret-key-here
FLASK_ENV=development

# Email configuration (optional)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

### Frontend Configuration

No additional configuration required for development. API endpoints are automatically configured.

## Database Setup

### Automatic Setup
- Database is created automatically on first run
- Sample data (312 incidents) is available
- No manual database setup required

### Manual System Reset
```bash
cd backend
rm cyber_incidents.db     # Delete existing database
python initialize_data.py # Initialize system with operational data
```

## Troubleshooting

### Backend Issues

#### Python/Flask Errors
```bash
# Check Python version
python --version

# Verify Flask installation
python -c "import flask; print(flask.__version__)"

# Check if port 5000 is available
netstat -an | findstr :5000
```

#### Import Errors
```bash
# Install missing dependencies
pip install Flask Flask-CORS Flask-SQLAlchemy requests python-dotenv

# Check current directory
pwd  # Should be in backend directory
```

#### Database Issues
```bash
# Reset system
rm cyber_incidents.db
python app.py           # Will recreate database
python initialize_data.py  # Initialize operational data
```

### Frontend Issues

#### Node.js/npm Errors
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## Environment Variables (Optional)

### Backend `.env`
```env
DATABASE_URL=sqlite:///cyber_incidents.db
SECRET_KEY=your-secret-key-here
FLASK_ENV=development
```

### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000
```

**Note**: Default values work without creating these files!

---

## Verify Installation

### Check Backend
Visit: `http://localhost:5000/health`

Should return:
```json
{
  "status": "healthy",
  "database": "connected",
  "timezone": "IST (UTC+5:30)",
  "timestamp": "..."
}
```

### Check Frontend
Visit: `http://localhost:3000`

You should see the dashboard with statistics and recent incidents.

---

## Next Steps

1. **Explore the Dashboard** - See overview statistics
2. **Check Live Monitor** - View real-time incident feed
3. **Open Map View** - See geographic distribution
4. **Generate Reports** - Create PDF/Excel reports
5. **Customize Settings** - Change theme, preferences

---

## Production Deployment

### Backend
```bash
# Use production WSGI server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Frontend
```bash
# Build for production
npm run build

# Serve with any static server
npx serve -s build
```

---

## Need Help?

- Check `README.md` for overview
- See `QUICK_REFERENCE.md` for common tasks
- Review `docs/` folder for detailed guides
