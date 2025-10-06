# SurakshaNetra Setup Guide

## Quick Setup (5 minutes)

### Step 1: Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run complete setup (creates database + seeds 6 months of data)
python setup_surakshanet ra.py

# Start backend server
python app.py
```

Backend will run on `http://localhost:5000`

### Step 2: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on `http://localhost:3000`

---

## What Gets Created

### Database
- **Location**: `backend/instance/cyber_incidents.db`
- **Tables**: Incidents, Platforms, Sectors
- **Data**: ~300 historical incidents (6 months)

### Features Available
1. **Dashboard** - Statistics overview
2. **Live Monitor** - Real-time incident feed
3. **Map View** - Geographic visualization
4. **Reports** - PDF/Excel generation
5. **Analytics** - Charts and trends
6. **Settings** - Theme and preferences

---

## Troubleshooting

### Backend Issues

**Port 5000 already in use?**
```python
# Edit backend/app.py, line 70
app.run(debug=True, host='0.0.0.0', port=5001)  # Change port
```

**Database errors?**
```bash
# Delete and recreate database
rm backend/instance/cyber_incidents.db
python backend/setup_surakshanet ra.py
```

**Missing dependencies?**
```bash
pip install -r requirements.txt
```

### Frontend Issues

**Port 3000 already in use?**
- You'll be prompted to use another port automatically

**API connection errors?**
- Ensure backend is running on port 5000
- Check `frontend/src/services/api.js` has correct API URL

**Module not found?**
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
