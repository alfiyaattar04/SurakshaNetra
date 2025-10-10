# SurakshaNetra Deployment Script for Windows (PowerShell)
# This script automates the deployment process on Windows

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Green
Write-Host "SurakshaNetra Deployment Script" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

# Check if .env file exists
if (-not (Test-Path .env)) {
    Write-Host "Warning: .env file not found!" -ForegroundColor Yellow
    Write-Host "Copying .env.production to .env" -ForegroundColor Yellow
    Copy-Item .env.production .env
    Write-Host "IMPORTANT: Please edit .env file with your configuration before continuing!" -ForegroundColor Red
    Read-Host "Press Enter to continue after editing .env file"
}

# Function to check if command exists
function Test-CommandExists {
    param($command)
    $null = Get-Command $command -ErrorAction SilentlyContinue
    return $?
}

# Check for required tools
Write-Host "`nChecking required tools..." -ForegroundColor Green

if (-not (Test-CommandExists docker)) {
    Write-Host "Error: Docker is not installed!" -ForegroundColor Red
    Write-Host "Please install Docker Desktop from https://docs.docker.com/desktop/install/windows-install/"
    exit 1
}

if (-not (Test-CommandExists docker-compose)) {
    Write-Host "Error: Docker Compose is not installed!" -ForegroundColor Red
    Write-Host "Docker Compose should come with Docker Desktop. Please reinstall Docker Desktop."
    exit 1
}

Write-Host "✓ All required tools are installed" -ForegroundColor Green

# Ask deployment type
Write-Host "`nSelect deployment type:" -ForegroundColor Yellow
Write-Host "1) Development (with hot reload)"
Write-Host "2) Production (optimized build)"
$deployType = Read-Host "Enter choice [1-2]"

# Stop existing containers
Write-Host "`nStopping existing containers..." -ForegroundColor Green
docker-compose down

# Clean up old images (optional)
$cleanup = Read-Host "Do you want to remove old Docker images? (y/n)"
if ($cleanup -eq "y") {
    Write-Host "Cleaning up old images..." -ForegroundColor Green
    docker system prune -f
}

# Build and start containers
if ($deployType -eq "1") {
    Write-Host "`nStarting in DEVELOPMENT mode..." -ForegroundColor Green
    docker-compose up -d --build
} else {
    Write-Host "`nStarting in PRODUCTION mode..." -ForegroundColor Green
    docker-compose --profile production up -d --build
}

# Wait for services to be healthy
Write-Host "`nWaiting for services to be ready..." -ForegroundColor Green
Start-Sleep -Seconds 10

# Check if services are running
Write-Host "`nChecking service health..." -ForegroundColor Green

$backendRunning = docker ps | Select-String "surakshanet ra-backend"
if ($backendRunning) {
    Write-Host "✓ Backend is running" -ForegroundColor Green
} else {
    Write-Host "✗ Backend failed to start" -ForegroundColor Red
    docker-compose logs backend
    exit 1
}

$frontendRunning = docker ps | Select-String "surakshanet ra-frontend"
if ($frontendRunning) {
    Write-Host "✓ Frontend is running" -ForegroundColor Green
} else {
    Write-Host "✗ Frontend failed to start" -ForegroundColor Red
    docker-compose logs frontend
    exit 1
}

$dbRunning = docker ps | Select-String "surakshanet ra-db"
if ($dbRunning) {
    Write-Host "✓ Database is running" -ForegroundColor Green
} else {
    Write-Host "✗ Database failed to start" -ForegroundColor Red
    docker-compose logs db
    exit 1
}

# Initialize database
Write-Host "`nInitializing database..." -ForegroundColor Green
docker-compose exec -T backend python init_db.py

# Optional: Seed data
$seedData = Read-Host "Do you want to seed initial data? (y/n)"
if ($seedData -eq "y") {
    Write-Host "Seeding historical data..." -ForegroundColor Green
    docker-compose exec -T backend python seed_historical_data.py
    
    Write-Host "Seeding dark web data..." -ForegroundColor Green
    docker-compose exec -T backend python seed_darkweb_data.py
}

# Display access information
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "Deployment Successful!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "`nAccess your application at:"
Write-Host "Frontend: " -NoNewline; Write-Host "http://localhost:3000" -ForegroundColor Green
Write-Host "Backend API: " -NoNewline; Write-Host "http://localhost:5000" -ForegroundColor Green
Write-Host "Health Check: " -NoNewline; Write-Host "http://localhost:5000/health" -ForegroundColor Green
Write-Host "`nUseful commands:"
Write-Host "View logs: " -NoNewline; Write-Host "docker-compose logs -f" -ForegroundColor Yellow
Write-Host "Stop services: " -NoNewline; Write-Host "docker-compose down" -ForegroundColor Yellow
Write-Host "Restart services: " -NoNewline; Write-Host "docker-compose restart" -ForegroundColor Yellow
Write-Host "View running containers: " -NoNewline; Write-Host "docker-compose ps" -ForegroundColor Yellow
Write-Host "`n========================================" -ForegroundColor Green
