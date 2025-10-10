# 🚀 Quick Start Guide - SurakshaNetra

Get your SurakshaNetra application up and running in minutes!

## 📦 Prerequisites

Before you begin, ensure you have:
- **Docker Desktop** installed ([Download here](https://www.docker.com/products/docker-desktop))
- **Git** installed (for cloning the repository)

That's it! Docker will handle everything else.

---

## ⚡ Quick Deploy (Recommended)

### Windows Users

1. **Open PowerShell** in the project directory
2. **Run the deployment script:**
   ```powershell
   .\deploy.ps1
   ```

### Linux/Mac Users

1. **Open Terminal** in the project directory
2. **Make the script executable:**
   ```bash
   chmod +x deploy.sh
   ```
3. **Run the deployment script:**
   ```bash
   ./deploy.sh
   ```

The script will:
- ✅ Check for required tools
- ✅ Set up environment variables
- ✅ Build and start all services
- ✅ Initialize the database
- ✅ Optionally seed sample data

---

## 🔧 Manual Deployment

If you prefer manual control:

### Step 1: Set Up Environment Variables

```bash
# Copy the production environment template
cp .env.production .env

# Edit the .env file with your configuration
# IMPORTANT: Change the default passwords and secret keys!
```

### Step 2: Start Services

```bash
# Build and start all containers
docker-compose up -d --build

# View logs (optional)
docker-compose logs -f
```

### Step 3: Initialize Database

```bash
# Run database initialization
docker-compose exec backend python init_db.py

# (Optional) Seed sample data
docker-compose exec backend python seed_historical_data.py
docker-compose exec backend python seed_darkweb_data.py
```

---

## 🌐 Access Your Application

Once deployed, access your application at:

- **Frontend (Web UI)**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health
- **API Documentation**: http://localhost:5000/ (shows available endpoints)

---

## 📊 Verify Deployment

### Check Service Status
```bash
docker-compose ps
```

All services should show "Up" status:
- `surakshanet ra-frontend`
- `surakshanet ra-backend`
- `surakshanet ra-db`
- `surakshanet ra-redis`

### Test Backend API
```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timezone": "IST (UTC+5:30)",
  "timestamp": "2025-10-10T11:20:58+05:30"
}
```

### Test Frontend
Open your browser and navigate to http://localhost:3000

You should see the SurakshaNetra dashboard.

---

## 🛠️ Common Commands

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart Services
```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Stop Services
```bash
docker-compose down
```

### Rebuild After Code Changes
```bash
docker-compose up -d --build
```

### Access Database
```bash
docker-compose exec db psql -U surakshanet ra_user -d surakshanet ra_db
```

### Access Backend Shell
```bash
docker-compose exec backend bash
```

---

## 🔍 Troubleshooting

### Port Already in Use

If you get a "port already in use" error:

**Windows:**
```powershell
# Find process using port 3000 or 5000
netstat -ano | findstr :3000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
# Find and kill process using port
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Services Not Starting

1. **Check Docker is running:**
   ```bash
   docker --version
   docker-compose --version
   ```

2. **View detailed logs:**
   ```bash
   docker-compose logs backend
   docker-compose logs frontend
   ```

3. **Restart Docker Desktop** and try again

### Database Connection Issues

1. **Check database is running:**
   ```bash
   docker-compose ps db
   ```

2. **Verify environment variables:**
   ```bash
   docker-compose exec backend env | grep DATABASE
   ```

3. **Restart database:**
   ```bash
   docker-compose restart db
   ```

### Frontend Can't Connect to Backend

1. **Check backend is accessible:**
   ```bash
   curl http://localhost:5000/health
   ```

2. **Verify REACT_APP_API_URL in frontend/.env:**
   ```
   REACT_APP_API_URL=http://localhost:5000
   ```

3. **Rebuild frontend:**
   ```bash
   docker-compose up -d --build frontend
   ```

---

## 🎯 Next Steps

### For Development
1. Enable hot reload by mounting volumes in `docker-compose.yml`
2. Install development dependencies
3. Set up your IDE for debugging

### For Production
1. **Change all default passwords** in `.env`
2. **Set up SSL/HTTPS** (see DEPLOYMENT.md)
3. **Configure domain names**
4. **Set up monitoring** (Sentry, New Relic, etc.)
5. **Enable automated backups**
6. **Review security checklist** in DEPLOYMENT.md

### Explore Features
- 📊 View real-time cyber incident dashboard
- 🗺️ Check geographic incident mapping
- 🕵️ Monitor dark web threats
- 📈 Analyze incident trends and statistics
- 🔔 Set up real-time alerts

---

## 📚 Additional Resources

- **Full Deployment Guide**: See `DEPLOYMENT.md` for detailed deployment options
- **Setup Instructions**: See `SETUP.md` for development setup
- **Project Documentation**: See `README.md` for feature overview

---

## 🆘 Need Help?

If you encounter issues:

1. Check the logs: `docker-compose logs -f`
2. Review the troubleshooting section above
3. Ensure all environment variables are set correctly
4. Verify Docker Desktop is running
5. Check that required ports (3000, 5000, 5432, 6379) are available

---

## 🎉 Success!

Your SurakshaNetra application should now be running!

**Frontend**: http://localhost:3000  
**Backend**: http://localhost:5000

Happy monitoring! 🛡️
