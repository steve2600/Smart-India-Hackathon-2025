# Smart Tourist Safety Monitoring App - Backend

This is the backend for the Smart Tourist Safety Monitoring App, built with Node.js, Express, and SQLite.

## Features

- User registration with basic KYC fields.
- Endpoint for panic alerts, logging location and timestamp.
- Basic anomaly detection: flags tourists if no location update for >15 minutes.
- API endpoints to fetch tourist list and panic alerts for the dashboard.

## Setup

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Running the Application

To start the backend server, run:

```bash
npm start
```

(Note: You might need to add `"start": "node server.js"` to your `package.json` scripts section if it's not already there.)

The server will run on `http://localhost:3000`.

## Database

The application uses SQLite. The database file `tourist_safety.db` will be created automatically in the `backend` directory when the server starts for the first time.

## API Endpoints

-   `POST /api/register`: Register a new tourist.
    -   Body: `{ "name": "string", "passport_aadhaar": "string", "emergency_contact": "string" }`
-   `POST /api/panic`: Log a panic alert.
    -   Body: `{ "touristId": "string", "latitude": number, "longitude": number }`
-   `GET /api/tourists`: Get a list of all registered tourists.
-   `GET /api/panic-alerts`: Get a list of all logged panic alerts.
