# Smart Tourist Safety Monitoring & Incident Response System

This project is a "Smart Tourist Safety Monitoring & Incident Response System" designed to enhance the safety of tourists. It comprises three main components: a backend server, a web-based dashboard, and a cross-platform mobile application. The entire stack is built using JavaScript/TypeScript.

## Features

### Core Functionality
- **User Registration:** Tourists can register via the mobile app with basic KYC details and emergency contacts.
- **Real-time Location Tracking:** Mobile app sends continuous location updates to the backend.
- **Panic Alerts:** Tourists can trigger a panic alert from the mobile app, sharing their live location with monitoring authorities.
- **Anomaly Detection (Rule-Based):** The backend identifies potential distress situations based on predefined rules:
    - Sudden location drop-offs (implausible distance moved).
    - Prolonged inactivity.
    - Deviation from planned routes.
    - Excessive speed.
- **Geo-fencing:**
    - **Dynamic Zone Management:** Authorities can add, edit, and delete geo-fencing zones (restricted, high-risk, safe, custom) directly from the dashboard.
    - **Zone Alerts:** Mobile app provides on-device alerts when tourists enter/exit defined geo-fencing zones.
    - **Dashboard Visualization:** Geo-fencing zones are displayed on the live map.
- **Tourist Monitoring Dashboard:**
    - Real-time visualization of tourist locations and panic alerts on an interactive map.
    - Ability to zoom to specific tourist locations or geo-fencing zones on click.
    - List of registered tourists with their status and safety scores.
    - Automated E-FIR generation for flagged tourists.

## Components

### 1. Backend
- **Description:** A Node.js application using the Express framework. It serves as the central API for the system, handling user registration, panic alerts, location updates, and providing data to the dashboard. It uses a SQLite database for data persistence.
- **Location:** `C:/Smart India Hackathon/backend`
- **Key Technologies:** Node.js, Express, SQLite, `cors`, `uuid`, `node-fetch`.

### 2. Dashboard
- **Description:** A React web application built with Create React App and written in TypeScript. It provides a user interface for monitoring tourists, displaying their locations, panic alerts, and geo-fencing zones on a map, and listing registered users. It also includes tools for managing geo-fencing zones.
- **Location:** `C:/Smart India Hackathon/dashboard/dashboard`
- **Key Technologies:** React, TypeScript, Material-UI, Leaflet (for maps), `@vgrid/react-leaflet-heatmap-layer`.

### 3. Mobile App
- **Description:** A cross-platform mobile application built with React Native and written in TypeScript. This app is intended for tourists. It allows them to register, send their location data, trigger a panic button, and receive geo-fencing alerts.
- **Location:** `C:/Smart India Hackathon/mobile-app/MobileApp`
- **Key Technologies:** React Native, TypeScript, React Native Paper (for UI), React Native Geolocation Service, React Native Maps.

## Getting Started

Each component of the project has its own set of commands and dependencies.

### Prerequisites
- Node.js (LTS version recommended)
- npm (Node Package Manager)
- Python 3 (for `add_zones.py` script)
- `pip install requests` (for `add_zones.py`)
- For Mobile App development: React Native development environment setup (Android Studio/Xcode, etc.)

### Setup and Running

#### 1. Backend
Navigate to the backend directory and install dependencies, then start the server:
```bash
cd "C:/Smart India Hackathon/backend"
npm install
npm start
```
The server will run on `http://localhost:3002`.

#### 2. Dashboard
Navigate to the dashboard directory and install dependencies, then start the application:
```bash
cd "C:/Smart India Hackathon/dashboard/dashboard"
npm install
npm start
```
The dashboard will typically open in your browser at `http://localhost:3000`.

#### 3. Mobile App
Navigate to the mobile app directory and install dependencies, then run on your desired platform:
```bash
cd "C:/Smart India Hackathon/mobile-app/MobileApp"
npm install
```
- **For Android:**
  ```bash
  npm run android
  ```
- **For iOS:**
  ```bash
  npm run ios
  ```

#### 4. Adding Geo-fencing Zones (Optional, for testing)
You can add multiple geo-fencing zones using the provided Python script. Ensure your backend server is running before executing.
```bash
cd "C:/Smart India Hackathon"
python add_zones.py
```
Alternatively, you can add zones manually via the dashboard's "Add Zone" button or by sending `POST` requests to `http://localhost:3002/api/geofencing-zones` (e.g., using Postman).

## API Endpoints (Backend)

-   `POST /api/register`: Register a new tourist.
-   `POST /api/panic`: Log a panic alert.
-   `POST /api/location`: Update tourist's location and perform anomaly detection.
-   `GET /api/tourists`: Get a list of all registered tourists.
-   `GET /api/panic-alerts`: Get a list of all logged panic alerts.
-   `GET /api/geofencing-zones`: Get a list of all geo-fencing zones.
-   `POST /api/geofencing-zones`: Create a new geo-fencing zone.
-   `PUT /api/geofencing-zones/:id`: Update an existing geo-fencing zone.
-   `DELETE /api/geofencing-zones/:id`: Delete a geo-fencing zone.
-   `GET /api/efir/:touristId`: Generate an E-FIR report for a specific tourist.

## Development Conventions

-   **Language:** JavaScript/TypeScript.
-   **Package Management:** `npm`.
-   **API:** RESTful API provided by the backend.
-   **Styling:** Material Design principles (Material-UI for dashboard, React Native Paper for mobile app).

---
