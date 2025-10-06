import re

# Indian cities with coordinates
INDIAN_CITIES = {
    'delhi': {'state': 'Delhi', 'lat': 28.6139, 'lon': 77.2090},
    'new delhi': {'state': 'Delhi', 'lat': 28.6139, 'lon': 77.2090},
    'mumbai': {'state': 'Maharashtra', 'lat': 19.0760, 'lon': 72.8777},
    'bangalore': {'state': 'Karnataka', 'lat': 12.9716, 'lon': 77.5946},
    'bengaluru': {'state': 'Karnataka', 'lat': 12.9716, 'lon': 77.5946},
    'hyderabad': {'state': 'Telangana', 'lat': 17.3850, 'lon': 78.4867},
    'chennai': {'state': 'Tamil Nadu', 'lat': 13.0827, 'lon': 80.2707},
    'kolkata': {'state': 'West Bengal', 'lat': 22.5726, 'lon': 88.3639},
    'pune': {'state': 'Maharashtra', 'lat': 18.5204, 'lon': 73.8567},
    'ahmedabad': {'state': 'Gujarat', 'lat': 23.0225, 'lon': 72.5714},
    'jaipur': {'state': 'Rajasthan', 'lat': 26.9124, 'lon': 75.7873},
    'surat': {'state': 'Gujarat', 'lat': 21.1702, 'lon': 72.8311},
    'lucknow': {'state': 'Uttar Pradesh', 'lat': 26.8467, 'lon': 80.9462},
    'kanpur': {'state': 'Uttar Pradesh', 'lat': 26.4499, 'lon': 80.3319},
    'nagpur': {'state': 'Maharashtra', 'lat': 21.1458, 'lon': 79.0882},
    'indore': {'state': 'Madhya Pradesh', 'lat': 22.7196, 'lon': 75.8577},
    'thane': {'state': 'Maharashtra', 'lat': 19.2183, 'lon': 72.9781},
    'bhopal': {'state': 'Madhya Pradesh', 'lat': 23.2599, 'lon': 77.4126},
    'visakhapatnam': {'state': 'Andhra Pradesh', 'lat': 17.6868, 'lon': 83.2185},
    'pimpri-chinchwad': {'state': 'Maharashtra', 'lat': 18.6298, 'lon': 73.7997},
    'patna': {'state': 'Bihar', 'lat': 25.5941, 'lon': 85.1376},
    'vadodara': {'state': 'Gujarat', 'lat': 22.3072, 'lon': 73.1812},
    'ghaziabad': {'state': 'Uttar Pradesh', 'lat': 28.6692, 'lon': 77.4538},
    'ludhiana': {'state': 'Punjab', 'lat': 30.9010, 'lon': 75.8573},
    'agra': {'state': 'Uttar Pradesh', 'lat': 27.1767, 'lon': 78.0081},
    'nashik': {'state': 'Maharashtra', 'lat': 19.9975, 'lon': 73.7898},
    'faridabad': {'state': 'Haryana', 'lat': 28.4089, 'lon': 77.3178},
    'meerut': {'state': 'Uttar Pradesh', 'lat': 28.9845, 'lon': 77.7064},
    'rajkot': {'state': 'Gujarat', 'lat': 22.3039, 'lon': 70.8022},
    'kalyan-dombivali': {'state': 'Maharashtra', 'lat': 19.2403, 'lon': 73.1305},
    'vasai-virar': {'state': 'Maharashtra', 'lat': 19.4612, 'lon': 72.7985},
    'varanasi': {'state': 'Uttar Pradesh', 'lat': 25.3176, 'lon': 82.9739},
    'srinagar': {'state': 'Jammu and Kashmir', 'lat': 34.0837, 'lon': 74.7973},
    'aurangabad': {'state': 'Maharashtra', 'lat': 19.8762, 'lon': 75.3433},
    'dhanbad': {'state': 'Jharkhand', 'lat': 23.7957, 'lon': 86.4304},
    'amritsar': {'state': 'Punjab', 'lat': 31.6340, 'lon': 74.8723},
    'navi mumbai': {'state': 'Maharashtra', 'lat': 19.0330, 'lon': 73.0297},
    'allahabad': {'state': 'Uttar Pradesh', 'lat': 25.4358, 'lon': 81.8463},
    'prayagraj': {'state': 'Uttar Pradesh', 'lat': 25.4358, 'lon': 81.8463},
    'ranchi': {'state': 'Jharkhand', 'lat': 23.3441, 'lon': 85.3096},
    'howrah': {'state': 'West Bengal', 'lat': 22.5958, 'lon': 88.2636},
    'coimbatore': {'state': 'Tamil Nadu', 'lat': 11.0168, 'lon': 76.9558},
    'jabalpur': {'state': 'Madhya Pradesh', 'lat': 23.1815, 'lon': 79.9864},
    'gwalior': {'state': 'Madhya Pradesh', 'lat': 26.2183, 'lon': 78.1828},
    'vijayawada': {'state': 'Andhra Pradesh', 'lat': 16.5062, 'lon': 80.6480},
    'jodhpur': {'state': 'Rajasthan', 'lat': 26.2389, 'lon': 73.0243},
    'madurai': {'state': 'Tamil Nadu', 'lat': 9.9252, 'lon': 78.1198},
    'raipur': {'state': 'Chhattisgarh', 'lat': 21.2514, 'lon': 81.6296},
    'kota': {'state': 'Rajasthan', 'lat': 25.2138, 'lon': 75.8648},
    'chandigarh': {'state': 'Chandigarh', 'lat': 30.7333, 'lon': 76.7794},
    'guwahati': {'state': 'Assam', 'lat': 26.1445, 'lon': 91.7362},
}

def extract_location(text):
    """Extract location information from text"""
    if not text:
        return None
    
    text_lower = text.lower()
    
    # Search for city mentions
    for city, data in INDIAN_CITIES.items():
        if city in text_lower:
            return {
                'city': city.title(),
                'state': data['state'],
                'country': 'India',
                'latitude': data['lat'],
                'longitude': data['lon']
            }
    
    # Check for state mentions if no city found
    states = {
        'maharashtra': {'lat': 19.7515, 'lon': 75.7139},
        'karnataka': {'lat': 15.3173, 'lon': 75.7139},
        'tamil nadu': {'lat': 11.1271, 'lon': 78.6569},
        'uttar pradesh': {'lat': 26.8467, 'lon': 80.9462},
        'gujarat': {'lat': 22.2587, 'lon': 71.1924},
        'west bengal': {'lat': 22.9868, 'lon': 87.8550},
        'rajasthan': {'lat': 27.0238, 'lon': 74.2179},
        'kerala': {'lat': 10.8505, 'lon': 76.2711},
        'punjab': {'lat': 31.1471, 'lon': 75.3412},
        'haryana': {'lat': 29.0588, 'lon': 76.0856},
    }
    
    for state, coords in states.items():
        if state in text_lower:
            return {
                'city': None,
                'state': state.title(),
                'country': 'India',
                'latitude': coords['lat'],
                'longitude': coords['lon']
            }
    
    # Check for "India" or "Indian" mention
    if 'india' in text_lower or 'indian' in text_lower:
        return {
            'city': None,
            'state': None,
            'country': 'India',
            'latitude': 20.5937,  # Center of India
            'longitude': 78.9629
        }
    
    return None

def get_location_from_incident(title, description):
    """Extract location from incident title and description"""
    # Try title first
    location = extract_location(title)
    if location:
        return location
    
    # Try description
    location = extract_location(description)
    if location:
        return location
    
    # Default to India if no specific location found
    return {
        'city': None,
        'state': None,
        'country': 'India',
        'latitude': 20.5937,
        'longitude': 78.9629
    }
