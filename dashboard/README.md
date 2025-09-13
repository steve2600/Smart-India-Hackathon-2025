# Smart Tourist Safety Monitoring App - Dashboard

This is the web dashboard for the Smart Tourist Safety Monitoring App, built with React.

## Features

- Displays a list of registered tourists with their current status (Safe/Alert/Flagged).
- Shows a map placeholder with pins for panic alerts.
- Automatically refreshes data from the backend every 10 seconds.

## Setup

1.  **Navigate to the dashboard directory:**
    ```bash
    cd dashboard/dashboard
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

## Running the Application

Make sure your backend server is running first.

To start the dashboard in development mode, run:

```bash
npm start
```

This will open the dashboard in your browser at `http://localhost:3001` (or another available port).

## Important Notes

-   **Backend URL:** The `src/services/api.ts` file contains a placeholder for the backend URL (`http://localhost:3000/api`). If your backend is running on a different IP address, you will need to update this URL.
-   **Map Component:** For MVP, the map is a simple placeholder. In a production environment, you would integrate a mapping library (e.g., Google Maps, Leaflet) to display actual geographical data.
