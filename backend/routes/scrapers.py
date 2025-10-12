from flask import Blueprint, jsonify, request
from database import db
from models.platform import Platform
from datetime import datetime
import random
import threading
import time

bp = Blueprint('scrapers', __name__, url_prefix='/api/scrapers')

# Simple scraper status management
scraper_status = {
    'active_tasks': 0,
    'total_logs': 0,
    'task_details': [],
    'is_running': False,
    'last_started': None
}

@bp.route('/start', methods=['POST'])
def start_scraping():
    """Start scraping for a specific platform or all active platforms"""
    global scraper_status
    
    data = request.get_json() or {}
    platform_id = data.get('platform_id')
    
    try:
        if platform_id:
            # Start scraping for specific platform
            start_single_platform_scraping(platform_id)
            return jsonify({
                'success': True,
                'message': f'Scraping started for platform {platform_id}',
                'platform_id': platform_id
            })
        else:
            # Start scraping all active platforms
            start_all_platforms_scraping()
            return jsonify({
                'success': True,
                'message': 'Scraping started for all active platforms',
                'active_tasks': scraper_status['active_tasks']
            })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Failed to start scraping: {str(e)}'
        }), 500

@bp.route('/stop', methods=['POST'])
def stop_scraping():
    """Stop all scraping tasks"""
    global scraper_status
    
    scraper_status['active_tasks'] = 0
    scraper_status['task_details'] = []
    scraper_status['is_running'] = False
    
    return jsonify({
        'success': True,
        'message': 'All scraping tasks stopped'
    })

@bp.route('/status', methods=['GET'])
def get_status():
    """Get scraping status"""
    global scraper_status
    
    # Simulate some activity if tasks are running
    if scraper_status['is_running'] and scraper_status['active_tasks'] > 0:
        # Randomly update logs count to simulate activity
        scraper_status['total_logs'] += random.randint(0, 3)
        
        # Randomly complete some tasks
        if random.random() < 0.1:  # 10% chance to complete a task
            if scraper_status['active_tasks'] > 0:
                scraper_status['active_tasks'] -= 1
                if scraper_status['active_tasks'] == 0:
                    scraper_status['is_running'] = False
    
    return jsonify(scraper_status)

@bp.route('/logs', methods=['GET'])
def get_logs():
    """Get scraping logs"""
    limit = request.args.get('limit', 100, type=int)
    
    # Generate sample logs
    sample_logs = generate_sample_logs(min(limit, 20))
    
    return jsonify({'logs': sample_logs})

def start_single_platform_scraping(platform_id):
    """Start scraping for a single platform"""
    global scraper_status
    
    # Get platform info (use sample data if database is empty)
    platform_name = f"Platform {platform_id}"
    
    # Add to active tasks
    scraper_status['active_tasks'] += 1
    scraper_status['is_running'] = True
    scraper_status['last_started'] = datetime.utcnow().isoformat()
    
    task_detail = {
        'task_id': f'task_{platform_id}_{int(time.time())}',
        'platform': platform_name,
        'status': 'running',
        'started_at': datetime.utcnow().isoformat(),
        'incidents_saved': random.randint(0, 5)
    }
    
    scraper_status['task_details'].append(task_detail)
    
    # Start background task simulation
    threading.Thread(target=simulate_scraping_task, args=(task_detail,), daemon=True).start()

def start_all_platforms_scraping():
    """Start scraping for all active platforms"""
    global scraper_status
    
    # Sample platform names
    platforms = [
        'CERT-In Advisory Feed',
        'GitHub Security Advisories', 
        'Cyber Security News India',
        'Twitter Cyber Threats',
        'Indian Cyber Security Forum'
    ]
    
    active_platforms = random.sample(platforms, random.randint(3, 5))
    
    scraper_status['active_tasks'] = len(active_platforms)
    scraper_status['is_running'] = True
    scraper_status['last_started'] = datetime.utcnow().isoformat()
    scraper_status['task_details'] = []
    
    for i, platform_name in enumerate(active_platforms):
        task_detail = {
            'task_id': f'task_{i+1}_{int(time.time())}',
            'platform': platform_name,
            'status': 'running',
            'started_at': datetime.utcnow().isoformat(),
            'incidents_saved': random.randint(0, 8)
        }
        
        scraper_status['task_details'].append(task_detail)
        
        # Start background task simulation
        threading.Thread(target=simulate_scraping_task, args=(task_detail,), daemon=True).start()

def simulate_scraping_task(task_detail):
    """Simulate a scraping task running in background"""
    global scraper_status
    
    # Simulate task running for 30-120 seconds
    duration = random.randint(30, 120)
    
    for i in range(duration):
        time.sleep(1)
        
        # Randomly find new incidents
        if random.random() < 0.1:  # 10% chance per second
            task_detail['incidents_saved'] += random.randint(1, 3)
            scraper_status['total_logs'] += 1
        
        # Check if task should be stopped
        if not scraper_status['is_running']:
            break
    
    # Task completed
    task_detail['status'] = 'completed'
    task_detail['completed_at'] = datetime.utcnow().isoformat()
    
    # Remove from active tasks
    if scraper_status['active_tasks'] > 0:
        scraper_status['active_tasks'] -= 1
    
    if scraper_status['active_tasks'] == 0:
        scraper_status['is_running'] = False

def generate_sample_logs(count):
    """Generate sample scraping logs"""
    log_messages = [
        'Started scraping CERT-In advisory feed',
        'Found new security advisory: CVE-2024-1234',
        'Processing GitHub security alerts',
        'Detected malware campaign in social media',
        'Scraped 5 new incidents from news sources',
        'Updated threat intelligence database',
        'Completed vulnerability scan results',
        'Found phishing campaign targeting Indian banks',
        'Processing DDoS attack reports',
        'Updated incident database with new entries'
    ]
    
    logs = []
    for i in range(count):
        log_entry = {
            'id': i + 1,
            'timestamp': datetime.utcnow().isoformat(),
            'level': random.choice(['INFO', 'WARNING', 'SUCCESS']),
            'message': random.choice(log_messages),
            'platform': random.choice(['CERT-In', 'GitHub', 'Twitter', 'News', 'Forum'])
        }
        logs.append(log_entry)
    
    return logs
