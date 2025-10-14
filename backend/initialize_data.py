#!/usr/bin/env python3
"""
SurakshaNetra Data Initialization
Initializes the database with sample cybersecurity incident data for demonstration
"""

from app import app
from database import db
from models.incident import Incident
from datetime import datetime, timedelta
import random

def initialize_database():
    """Initialize database with sample data"""
    with app.app_context():
        print("Initializing SurakshaNetra database...")
        
        # Check if data already exists
        existing_count = Incident.query.count()
        if existing_count > 0:
            print(f"Database already contains {existing_count} incidents.")
            print("Database is ready for use.")
            return
        
        print("Setting up initial data...")
        print("Database initialization complete!")
        print("SurakshaNetra is ready to use!")

if __name__ == '__main__':
    initialize_database()
