# Project Overview

This project is a "Smart Tourist Safety Monitoring App" designed to enhance the safety of tourists. It consists of three main components: a backend server, a web-based dashboard, and a mobile application. The entire stack is built using JavaScript/TypeScript.

## Components

### 1. Backend

*   **Description:** A Node.js application using the Express framework. It serves as the central API for the system, handling user registration, panic alerts, and providing data to the dashboard. It uses a SQLite database for data persistence.
*   **Location:** `C:/Smart India Hackathon/backend`
*   **Key Technologies:** Node.js, Express, SQLite, cors, node-fetch, uuid.

### 2. Dashboard

*   **Description:** A React web application built with Create React App and written in TypeScript. It provides a user interface for monitoring tourists, likely displaying their locations on a map, showing panic alerts, and listing registered users.
*   **Location:** `C:/Smart India Hackathon/dashboard/dashboard`
*   **Key Technologies:** React, TypeScript, Material-UI, Leaflet (for maps).

### 3. Mobile App

*   **Description:** A cross-platform mobile application built with React Native and written in TypeScript. This app is intended for tourists to carry with them. It allows them to register, send their location data, and trigger a panic button in case of an emergency.
*   **Location:** `C:/Smart India Hackathon/mobile-app/MobileApp`
*   **Key Technologies:** React Native, TypeScript, React Native Paper (for UI), React Native Geolocation Service.

# Building and Running

Each component of the project has its own set of commands and dependencies.

## Backend

1.  **Navigate to the directory:**
    ```bash
    cd "C:/Smart India Hackathon/backend"
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Run the server:**
    ```bash
    npm start
    ```
    *(Note: You might need to add `"start": "node server.js"` to the `scripts` section of `C:/Smart India Hackathon/backend/package.json`)*

## Dashboard

1.  **Navigate to the directory:**
    ```bash
    cd "C:/Smart India Hackathon/dashboard/dashboard"
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Run the application:**
    ```bash
    npm start
    ```

## Mobile App

1.  **Navigate to the directory:**
    ```bash
    cd "C:/Smart India Hackathon/mobile-app/MobileApp"
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Run the application:**
    *   **For Android:**
        ```bash
        npm run android
        ```
    *   **For iOS:**
        ```bash
        npm run ios
        ```

# Development Conventions

*   **Language:** The entire project is written in JavaScript/TypeScript.
*   **Package Management:** Each component uses `npm` for package management.
*   **API:** The backend provides a RESTful API for the frontend components to consume.
*   **Styling:** The dashboard uses Material-UI, and the mobile app uses React Native Paper, suggesting a preference for Material Design.
