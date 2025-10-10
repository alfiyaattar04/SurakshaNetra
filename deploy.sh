#!/bin/bash

# SurakshaNetra Deployment Script
# This script automates the deployment process

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}SurakshaNetra Deployment Script${NC}"
echo -e "${GREEN}========================================${NC}"

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}Warning: .env file not found!${NC}"
    echo -e "${YELLOW}Copying .env.production to .env${NC}"
    cp .env.production .env
    echo -e "${RED}IMPORTANT: Please edit .env file with your configuration before continuing!${NC}"
    read -p "Press enter to continue after editing .env file..."
fi

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check for required tools
echo -e "\n${GREEN}Checking required tools...${NC}"

if ! command_exists docker; then
    echo -e "${RED}Error: Docker is not installed!${NC}"
    echo "Please install Docker from https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command_exists docker-compose; then
    echo -e "${RED}Error: Docker Compose is not installed!${NC}"
    echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
    exit 1
fi

echo -e "${GREEN}✓ All required tools are installed${NC}"

# Ask deployment type
echo -e "\n${YELLOW}Select deployment type:${NC}"
echo "1) Development (with hot reload)"
echo "2) Production (optimized build)"
read -p "Enter choice [1-2]: " deploy_type

# Stop existing containers
echo -e "\n${GREEN}Stopping existing containers...${NC}"
docker-compose down

# Clean up old images (optional)
read -p "Do you want to remove old Docker images? (y/n): " cleanup
if [ "$cleanup" = "y" ]; then
    echo -e "${GREEN}Cleaning up old images...${NC}"
    docker system prune -f
fi

# Build and start containers
if [ "$deploy_type" = "1" ]; then
    echo -e "\n${GREEN}Starting in DEVELOPMENT mode...${NC}"
    docker-compose up -d --build
else
    echo -e "\n${GREEN}Starting in PRODUCTION mode...${NC}"
    docker-compose --profile production up -d --build
fi

# Wait for services to be healthy
echo -e "\n${GREEN}Waiting for services to be ready...${NC}"
sleep 10

# Check if services are running
echo -e "\n${GREEN}Checking service health...${NC}"

if docker ps | grep -q "surakshanet ra-backend"; then
    echo -e "${GREEN}✓ Backend is running${NC}"
else
    echo -e "${RED}✗ Backend failed to start${NC}"
    docker-compose logs backend
    exit 1
fi

if docker ps | grep -q "surakshanet ra-frontend"; then
    echo -e "${GREEN}✓ Frontend is running${NC}"
else
    echo -e "${RED}✗ Frontend failed to start${NC}"
    docker-compose logs frontend
    exit 1
fi

if docker ps | grep -q "surakshanet ra-db"; then
    echo -e "${GREEN}✓ Database is running${NC}"
else
    echo -e "${RED}✗ Database failed to start${NC}"
    docker-compose logs db
    exit 1
fi

# Initialize database
echo -e "\n${GREEN}Initializing database...${NC}"
docker-compose exec -T backend python init_db.py

# Optional: Seed data
read -p "Do you want to seed initial data? (y/n): " seed_data
if [ "$seed_data" = "y" ]; then
    echo -e "${GREEN}Seeding historical data...${NC}"
    docker-compose exec -T backend python seed_historical_data.py
    
    echo -e "${GREEN}Seeding dark web data...${NC}"
    docker-compose exec -T backend python seed_darkweb_data.py
fi

# Display access information
echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}Deployment Successful!${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\nAccess your application at:"
echo -e "${GREEN}Frontend:${NC} http://localhost:3000"
echo -e "${GREEN}Backend API:${NC} http://localhost:5000"
echo -e "${GREEN}Health Check:${NC} http://localhost:5000/health"
echo -e "\nUseful commands:"
echo -e "${YELLOW}View logs:${NC} docker-compose logs -f"
echo -e "${YELLOW}Stop services:${NC} docker-compose down"
echo -e "${YELLOW}Restart services:${NC} docker-compose restart"
echo -e "${YELLOW}View running containers:${NC} docker-compose ps"
echo -e "\n${GREEN}========================================${NC}"
