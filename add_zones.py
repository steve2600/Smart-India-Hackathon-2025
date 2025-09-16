import requests
import json
import time

# Backend API URL
API_URL = "http://localhost:3002/api/geofencing-zones"

# List of geo-fencing zones for India
zones = [
    {
        "name": "India Gate",
        "type": "landmark",
        "latitude": 28.6129,
        "longitude": 77.2295,
        "radius": 200,
        "color": "blue",
        "alert_message": "You are near India Gate, a war memorial in New Delhi.",
        "risk_level": 2
    },
    {
        "name": "Gateway of India",
        "type": "landmark",
        "latitude": 18.9219,
        "longitude": 72.8347,
        "radius": 150,
        "color": "blue",
        "alert_message": "You are near the iconic Gateway of India in Mumbai.",
        "risk_level": 2
    },
    {
        "name": "Taj Mahal",
        "type": "landmark",
        "latitude": 27.1751,
        "longitude": 78.0421,
        "radius": 300,
        "color": "blue",
        "alert_message": "You are near the magnificent Taj Mahal in Agra.",
        "risk_level": 2
    },
    {
        "name": "Qutub Minar",
        "type": "landmark",
        "latitude": 28.5245,
        "longitude": 77.1855,
        "radius": 100,
        "color": "blue",
        "alert_message": "You are near Qutub Minar, a UNESCO World Heritage Site.",
        "risk_level": 2
    },
    {
        "name": "Hawa Mahal",
        "type": "landmark",
        "latitude": 26.9239,
        "longitude": 75.8267,
        "radius": 100,
        "color": "blue",
        "alert_message": "You are near Hawa Mahal, the Palace of Winds in Jaipur.",
        "risk_level": 2
    },
    {
        "name": "Red Fort",
        "type": "landmark",
        "latitude": 28.6562,
        "longitude": 77.2410,
        "radius": 250,
        "color": "blue",
        "alert_message": "You are near the historic Red Fort in Delhi.",
        "risk_level": 3
    },
    {
        "name": "Meenakshi Amman Temple",
        "type": "landmark",
        "latitude": 9.9197,
        "longitude": 78.1198,
        "radius": 200,
        "color": "blue",
        "alert_message": "You are near the sacred Meenakshi Amman Temple in Madurai.",
        "risk_level": 2
    },
    {
        "name": "Golden Temple",
        "type": "landmark",
        "latitude": 31.6200,
        "longitude": 74.8765,
        "radius": 180,
        "color": "blue",
        "alert_message": "You are near the Golden Temple in Amritsar.",
        "risk_level": 2
    },
    {
        "name": "Varanasi Ghats",
        "type": "cultural",
        "latitude": 25.3000,
        "longitude": 83.0000,
        "radius": 500,
        "color": "orange",
        "alert_message": "You are near the holy Ghats of Varanasi.",
        "risk_level": 5
    },
    {
        "name": "Goa Beach Zone",
        "type": "recreational",
        "latitude": 15.2993,
        "longitude": 74.1240,
        "radius": 1000,
        "color": "green",
        "alert_message": "Enjoy the beaches of Goa!",
        "risk_level": 3
    },
    {
        "name": "Sundarbans National Park",
        "type": "nature",
        "latitude": 21.9497,
        "longitude": 88.8933,
        "radius": 5000,
        "color": "red",
        "alert_message": "You are entering a dense forest area. Be cautious.",
        "risk_level": 8
    }
]

print(f"Attempting to add {len(zones)} geo-fencing zones...")

for i, zone_data in enumerate(zones):
    try:
        response = requests.post(API_URL, json=zone_data)
        response.raise_for_status()  # Raise an exception for HTTP errors (4xx or 5xx)
        print(f"Zone {i + 1}/{len(zones)} '{zone_data['name']}': Successfully added. Response: {response.json()}")
    except requests.exceptions.RequestException as e:
        print(f"Zone {i + 1}/{len(zones)} '{zone_data['name']}': Failed to add. Error: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"  Response content: {e.response.text}")
    time.sleep(0.1)  # Small delay to avoid overwhelming the server

print("\nFinished attempting to add geo-fencing zones.")
