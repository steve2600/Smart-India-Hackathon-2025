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
    },
    # North-East India Zones
    {
        "name": "Guwahati City Center",
        "type": "urban",
        "latitude": 26.1830,
        "longitude": 91.7400,
        "radius": 1500,
        "color": "blue",
        "alert_message": "You are in Guwahati city center. Stay vigilant.",
        "risk_level": 4
    },
    {
        "name": "Kaziranga National Park",
        "type": "nature",
        "latitude": 26.6054,
        "longitude": 93.2290,
        "radius": 10000,
        "color": "green",
        "alert_message": "You are in Kaziranga National Park. Observe wildlife from a safe distance.",
        "risk_level": 6
    },
    {
        "name": "Shillong Peak Area",
        "type": "tourist_spot",
        "latitude": 25.5490,
        "longitude": 91.8580,
        "radius": 500,
        "color": "blue",
        "alert_message": "Enjoy the views from Shillong Peak.",
        "risk_level": 3
    },
    {
        "name": "Imphal Market Area",
        "type": "urban",
        "latitude": 24.8000,
        "longitude": 93.9500,
        "radius": 800,
        "color": "orange",
        "alert_message": "You are in a busy market area in Imphal. Be aware of your surroundings.",
        "risk_level": 5
    },
    {
        "name": "Kohima War Cemetery",
        "type": "historical",
        "latitude": 25.6740,
        "longitude": 94.1080,
        "radius": 300,
        "color": "blue",
        "alert_message": "You are near the Kohima War Cemetery. Respect the memorial.",
        "risk_level": 2
    },
    {
        "name": "Aizawl City Outskirts",
        "type": "violence-danger prone",
        "latitude": 23.7300,
        "longitude": 92.7200,
        "radius": 2000,
        "color": "red",
        "alert_message": "You are in a potentially high-risk area in Aizawl. Exercise extreme caution.",
        "risk_level": 9
    },
    {
        "name": "Agartala Border Area",
        "type": "border_zone",
        "latitude": 23.8800,
        "longitude": 91.2500,
        "radius": 1000,
        "color": "red",
        "alert_message": "You are near the international border. Follow local regulations and avoid unauthorized crossings.",
        "risk_level": 8
    },
    {
        "name": "Gangtok MG Marg",
        "type": "urban",
        "latitude": 27.3300,
        "longitude": 88.6100,
        "radius": 400,
        "color": "blue",
        "alert_message": "You are in the pedestrian zone of MG Marg, Gangtok. Enjoy the local atmosphere.",
        "risk_level": 3
    },
    {
        "name": "Itanagar Wildlife Sanctuary",
        "type": "nature",
        "latitude": 27.1000,
        "longitude": 93.6500,
        "radius": 7000,
        "color": "green",
        "alert_message": "You are near Itanagar Wildlife Sanctuary. Be aware of wild animals.",
        "risk_level": 7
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
