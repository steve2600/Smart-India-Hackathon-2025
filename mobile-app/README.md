# Smart Tourist Safety Monitoring App - Mobile App

This is the mobile application for the Smart Tourist Safety Monitoring App, built with React Native.

## Features

- User signup with basic KYC fields (Name, Passport/Aadhaar No., Emergency Contact).
- Geo-fencing alert when entering a restricted/high-risk zone (dummy zones for MVP).
- Panic button that shares live location via API to the backend.

## Setup

1.  **Navigate to the mobile app directory:**
    ```bash
    cd mobile-app/MobileApp
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Link native modules (for `react-native-geolocation-service` and `react-native-permissions`):
    ```bash
    npx react-native link react-native-geolocation-service
    npx react-native link react-native-permissions
    ```
    *Note: For newer React Native versions, auto-linking might handle this. If you encounter issues, manual linking might be required as per their documentation.*

4.  **Android Specific Setup (if running on Android):
    -   Add the following permissions to `android/app/src/main/AndroidManifest.xml`:
        ```xml
        <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
        <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
        <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" /> <!-- For Android 10+ if you need background location -->
        ```
    -   Ensure Google Play Services are available on your emulator/device.

## Running the Application

Make sure your backend server is running first.

To run the application on an Android emulator/device:

```bash
npx react-native run-android
```

To run the application on an iOS simulator/device:

```bash
npx react-native run-ios
```

## Important Notes

-   **Backend URL:** The `src/services/api.ts` file contains a placeholder for the backend URL (`http://localhost:3000/api`). If your backend is running on a different IP address (e.g., from another machine or a deployed server), you will need to update this URL.
-   **Geo-fencing:** The restricted zones are hardcoded in `src/screens/HomeScreen.tsx` for MVP purposes. In a real application, these would be fetched from the backend.
