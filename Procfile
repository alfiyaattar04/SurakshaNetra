# Heroku Procfile
# This file tells Heroku how to run your application

# Web process (backend)
web: cd backend && gunicorn -w 4 -b 0.0.0.0:$PORT --timeout 120 app:app

# Release phase (runs before deployment)
release: cd backend && python init_db.py

# Worker process (for background tasks - optional)
# worker: cd backend && celery -A app.celery worker --loglevel=info
