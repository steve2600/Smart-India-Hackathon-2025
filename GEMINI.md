# Project: Smart Tourist Safety Monitoring App

## Project Overview

This project is a comprehensive safety monitoring system for tourists, designed to provide peace of mind and a rapid response mechanism in case of emergencies. It consists of three main components:

1.  **Backend (Node.js/Express):** The central server that manages all data and logic. It uses a SQLite database to store information about tourists, their locations, and any panic alerts. It exposes a REST API for the mobile and web clients. Key features include user registration, panic alert logging, and basic anomaly detection (flagging users for inactivity or excessive speed).

2.  **Web Dashboard (React/TypeScript):** A monitoring interface for authorities or support staff. It displays a real-time list of all registered tourists, their current safety status (e.g., Safe, Panic, Flagged), and a map that visualizes the locations of panic alerts. The dashboard is built with Material-UI for the component library and Leaflet for the map.

3.  **Mobile App (React Native):** The client application for tourists. It allows them to register for the service and, most importantly, features a prominent "Panic Button" to send an immediate alert with their live location to the backend. It also includes geo-fencing capabilities to warn users if they enter a pre-defined restricted zone.

The architecture is a classic client-server model where the mobile app and web dashboard act as clients to the central Node.js backend.

## Building and Running

Each component of the project must be run separately.

### 1. Backend

The backend server must be running for the dashboard and mobile app to function.

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Start the server (runs on http://localhost:3002 by default)
npm start
```

### 2. Web Dashboard

```bash
# Navigate to the dashboard directory
cd dashboard/dashboard

# Install dependencies
npm install

# Start the development server (runs on http://localhost:3000 or next available port)
npm start
```

### 3. Mobile App

```bash
# Navigate to the mobile app directory
cd mobile-app/MobileApp

# Install dependencies
npm install

# Run on an Android emulator/device
npx react-native run-android

# Run on an iOS simulator/device
npx react-native run-ios
```

**TODO:** The API base URL is hardcoded in `dashboard/dashboard/src/services/api.ts` and `mobile-app/MobileApp/src/services/api.ts`. These should be moved to environment variables for better configuration management.

## Development Conventions

*   **Backend:** The backend is written in JavaScript (ES6) using Express.js. It follows a standard routing pattern, with API logic separated into the `routes` directory. Database interactions are handled via the `sqlite3` library.
*   **Frontend (Dashboard):** The dashboard is a modern React application written in TypeScript. It uses functional components with hooks. Styling is managed using Material-UI (MUI), primarily with the `sx` prop. API interactions are centralized in the `src/services/api.ts` file.
*   **Frontend (Mobile):** The mobile app is built with React Native and uses functional components. It leverages native device capabilities like GPS through libraries such as `react-native-geolocation-service` and handles permissions with `react-native-permissions`.
*   **API:** The REST API uses JSON for data exchange. Key endpoints include `/api/register`, `/api/panic`, `/api/location`, `/api/tourists`, and `/api/panic-alerts`.
