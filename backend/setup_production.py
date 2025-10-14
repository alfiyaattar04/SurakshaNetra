#!/usr/bin/env python3
"""
SurakshaNetra Production Environment Setup
Configures the system for production deployment with necessary data initialization
"""

import os
import sys
from services.data_management import initialize_system_database

def setup_production_environment():
    """Setup production environment for SurakshaNetra"""
    print("=" * 60)
    print("SurakshaNetra Production Environment Setup")
    print("=" * 60)
    print("Configuring system for production deployment...")
    print()
    
    try:
        # Initialize production database
        initialize_system_database()
        
        print()
        print("=" * 60)
        print("Production environment setup completed successfully!")
        print("System is ready for deployment.")
        print("=" * 60)
        
    except Exception as e:
        print(f"Setup failed: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    setup_production_environment()
