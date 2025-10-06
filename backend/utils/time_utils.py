"""
Time utilities for IST (Indian Standard Time)
IST is UTC+5:30
"""
from datetime import datetime, timedelta
import pytz

# IST timezone
IST = pytz.timezone('Asia/Kolkata')

def get_ist_time():
    """Get current time in IST"""
    return datetime.now(IST)

def utc_to_ist(utc_time):
    """Convert UTC time to IST"""
    if utc_time.tzinfo is None:
        utc_time = pytz.utc.localize(utc_time)
    return utc_time.astimezone(IST)

def ist_to_utc(ist_time):
    """Convert IST time to UTC"""
    if ist_time.tzinfo is None:
        ist_time = IST.localize(ist_time)
    return ist_time.astimezone(pytz.utc)

def format_ist_time(dt, format_type='datetime'):
    """
    Format datetime in IST
    
    Args:
        dt: datetime object
        format_type: 'datetime', 'date', 'time', 'full'
    
    Returns:
        Formatted string
    """
    if not dt:
        return None
    
    # Convert to IST if not already
    if dt.tzinfo is None:
        dt = pytz.utc.localize(dt)
    ist_time = dt.astimezone(IST)
    
    if format_type == 'datetime':
        return ist_time.strftime('%Y-%m-%d %I:%M %p IST')
    elif format_type == 'date':
        return ist_time.strftime('%Y-%m-%d')
    elif format_type == 'time':
        return ist_time.strftime('%I:%M %p IST')
    elif format_type == 'full':
        return ist_time.strftime('%A, %B %d, %Y %I:%M:%S %p IST')
    else:
        return ist_time.isoformat()

def get_ist_timestamp():
    """Get current IST timestamp as string"""
    return get_ist_time().strftime('%Y-%m-%d %I:%M:%S %p IST')
