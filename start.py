#!/usr/bin/env python3
"""
SurakshaNetra Quick Start Script
Simple script to start the SurakshaNetra platform
"""

import subprocess
import sys
import os
import time

def start_backend():
    """Start the backend server"""
    print("🛡️  Starting SurakshaNetra Backend...")
    backend_dir = os.path.join(os.path.dirname(__file__), 'backend')
    
    try:
        # Start the Flask server
        print("✓ Backend server starting on http://localhost:5000")
        backend_process = subprocess.Popen([
            sys.executable, 'app.py'
        ], cwd=backend_dir)
        
        return backend_process
    except Exception as e:
        print(f"✗ Failed to start backend: {e}")
        return None

def main():
    """Main startup function"""
    print("=" * 50)
    print("🛡️  SurakshaNetra - Cybersecurity Platform")
    print("=" * 50)
    
    try:
        # Start backend
        backend_process = start_backend()
        if not backend_process:
            sys.exit(1)
        
        print("\n🚀 SurakshaNetra Backend is running!")
        print("📊 API Server: http://localhost:5000")
        print("\nTo start the frontend:")
        print("  cd frontend")
        print("  npm start")
        print("\nPress Ctrl+C to stop the backend")
        print("=" * 50)
        
        # Wait for user to stop
        try:
            backend_process.wait()
        except KeyboardInterrupt:
            print("\n\nShutting down SurakshaNetra...")
            backend_process.terminate()
            print("✓ Backend stopped successfully")
            
    except Exception as e:
        print(f"✗ Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
