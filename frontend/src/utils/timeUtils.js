/**
 * Time Utilities for IST (Indian Standard Time)
 * IST is UTC+5:30
 */

/**
 * Get current time in IST
 * @returns {Date} Current date/time in IST
 */
export const getISTTime = () => {
  const now = new Date();
  // Convert to IST (UTC+5:30)
  const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
  const utcTime = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
  const istTime = new Date(utcTime + istOffset);
  return istTime;
};

/**
 * Format date/time in IST
 * @param {Date|string} date - Date to format
 * @param {string} format - Format type ('full', 'date', 'time', 'datetime', 'relative')
 * @returns {string} Formatted date/time string
 */
export const formatISTTime = (date, format = 'datetime') => {
  if (!date) return 'N/A';
  
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  
  // Convert to IST
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcTime = inputDate.getTime() + (inputDate.getTimezoneOffset() * 60 * 1000);
  const istDate = new Date(utcTime + istOffset);
  
  const options = {
    timeZone: 'Asia/Kolkata',
  };
  
  switch (format) {
    case 'full':
      return istDate.toLocaleString('en-IN', {
        ...options,
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      });
      
    case 'date':
      return istDate.toLocaleDateString('en-IN', {
        ...options,
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      
    case 'time':
      return istDate.toLocaleTimeString('en-IN', {
        ...options,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
    case 'datetime':
      return istDate.toLocaleString('en-IN', {
        ...options,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      
    case 'relative':
      return getRelativeTime(istDate);
      
    default:
      return istDate.toLocaleString('en-IN', options);
  }
};

/**
 * Get relative time (e.g., "2 hours ago", "just now")
 * @param {Date} date - Date to compare
 * @returns {string} Relative time string
 */
export const getRelativeTime = (date) => {
  const now = getISTTime();
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  
  // Convert to IST
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcTime = inputDate.getTime() + (inputDate.getTimezoneOffset() * 60 * 1000);
  const istDate = new Date(utcTime + istOffset);
  
  const diffMs = now - istDate;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);
  
  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
  if (diffDay === 1) return 'yesterday';
  if (diffDay < 7) return `${diffDay} days ago`;
  if (diffWeek < 4) return `${diffWeek} week${diffWeek !== 1 ? 's' : ''} ago`;
  if (diffMonth < 12) return `${diffMonth} month${diffMonth !== 1 ? 's' : ''} ago`;
  return `${diffYear} year${diffYear !== 1 ? 's' : ''} ago`;
};

/**
 * Format timestamp for display
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted timestamp with IST indicator
 */
export const formatTimestamp = (date) => {
  if (!date) return 'N/A';
  return `${formatISTTime(date, 'datetime')} IST`;
};

/**
 * Get IST timezone offset string
 * @returns {string} IST offset (e.g., "UTC+5:30")
 */
export const getISTOffset = () => {
  return 'UTC+5:30';
};

/**
 * Check if date is today in IST
 * @param {Date|string} date - Date to check
 * @returns {boolean} True if date is today
 */
export const isToday = (date) => {
  const now = getISTTime();
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  
  // Convert to IST
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcTime = inputDate.getTime() + (inputDate.getTimezoneOffset() * 60 * 1000);
  const istDate = new Date(utcTime + istOffset);
  
  return (
    istDate.getDate() === now.getDate() &&
    istDate.getMonth() === now.getMonth() &&
    istDate.getFullYear() === now.getFullYear()
  );
};

/**
 * Format date range in IST
 * @param {Date|string} startDate - Start date
 * @param {Date|string} endDate - End date
 * @returns {string} Formatted date range
 */
export const formatDateRange = (startDate, endDate) => {
  const start = formatISTTime(startDate, 'date');
  const end = formatISTTime(endDate, 'date');
  return `${start} - ${end}`;
};

export default {
  getISTTime,
  formatISTTime,
  getRelativeTime,
  formatTimestamp,
  getISTOffset,
  isToday,
  formatDateRange
};
