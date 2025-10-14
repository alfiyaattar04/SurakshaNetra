#!/usr/bin/env python3
"""
SurakshaNetra Data Initialization
Initializes the database and configures system for operational use
"""

from services.data_management import initialize_system_database

def initialize_database():
    """Initialize database for operational use"""
    print("Initializing SurakshaNetra operational environment...")
    
    try:
        # Initialize system using production data management services
        initialize_system_database()
        print("System initialization completed successfully!")
        
    except Exception as e:
        print(f"Initialization failed: {str(e)}")
        return False
    
    return True

if __name__ == '__main__':
    initialize_database()
