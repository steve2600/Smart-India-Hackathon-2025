const { default: fetch } = require('node-fetch');
const { v4: uuidv4 } = require('uuid');

const API_BASE_URL = 'http://localhost:3002/api';

// Helper to pause execution
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to make API calls
async function callApi(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };
    if (body) {
        options.body = JSON.stringify(body);
    }
    const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || `API call to ${endpoint} failed`);
    }
    return data;
}

async function simulateAnomalies() {
    console.log('Starting anomaly simulation...');

    // --- Test Tourist 1: Inactivity & Silent ---
    console.log('\n--- Scenario: Inactivity & Silent ---');
    const tourist1Name = 'Simulated Inactive';
    let currentLat1 = 28.6139; // Delhi
    let currentLon1 = 77.2090;

    try {
        console.log('Registering Tourist 1...');
        const registerResponse1 = await callApi('/register', 'POST', {
            name: tourist1Name,
            passport_aadhaar: `INACTIVE${uuidv4().slice(0, 8)}`,
            emergency_contact: '9876543210',
            trip_itinerary: 'Delhi-Mumbai'
        });
        const actualTourist1Id = registerResponse1.touristId;
        console.log(`Tourist 1 (${tourist1Name}) registered with ID: ${actualTourist1Id}`);

        console.log('Sending initial location update for Tourist 1...');
        await callApi('/location', 'POST', { touristId: actualTourist1Id, latitude: currentLat1, longitude: currentLon1 });
        console.log('Tourist 1 status should be Safe.');

        console.log('Waiting 15 seconds to trigger Flagged status...');
        await sleep(15 * 1000); // 15 seconds
        // Do NOT send location update here to simulate inactivity
        // The backend's next location update for this tourist will trigger the check
        console.log('Tourist 1 status should now be Flagged (check dashboard after next poll).');

        console.log('Waiting another 30 seconds to trigger Silent status (total ~45 seconds)...');
        await sleep(30 * 1000); // 30 seconds
        // Do NOT send location update here to simulate prolonged inactivity
        console.log('Tourist 1 status should now be Silent (check dashboard after next poll).');
        console.log(`Tourist 1 final location: Lat ${currentLat1}, Lon ${currentLon1}`);

    } catch (error) {
        console.error('Error in Inactivity/Silent scenario:', error.message);
    }

    // --- Test Tourist 2: Speed Anomaly ---
    console.log('\n--- Scenario: Speed Anomaly ---');
    const tourist2Name = 'Simulated Speedster';
    let currentLat2 = 28.6139; // Delhi
    let currentLon2 = 77.2090;

    try {
        console.log('Registering Tourist 2...');
        const registerResponse2 = await callApi('/register', 'POST', {
            name: tourist2Name,
            passport_aadhaar: `SPEED${uuidv4().slice(0, 8)}`,
            emergency_contact: '9988776655',
            trip_itinerary: 'Delhi-Agra'
        });
        const actualTourist2Id = registerResponse2.touristId;
        console.log(`Tourist 2 (${tourist2Name}) registered with ID: ${actualTourist2Id}`);

        console.log('Sending initial location update for Tourist 2...');
        await callApi('/location', 'POST', { touristId: actualTourist2Id, latitude: currentLat2, longitude: currentLon2 });
        console.log('Tourist 2 status should be Safe.');

        console.log('Simulating rapid movement (Speed Anomaly)...');
        // Move a distance that triggers speed anomaly but not location anomaly
        const newLat2 = currentLat2 + 0.05; // Approx 5.5km north
        const newLon2 = currentLon2 + 0.0;
        await sleep(1 * 1000); // 1 second
        await callApi('/location', 'POST', { touristId: actualTourist2Id, latitude: newLat2, longitude: newLon2 });
        console.log('Tourist 2 status should now be Speed Anomaly.');
        console.log(`Tourist 2 final location: Lat ${newLat2}, Lon ${newLon2}`);

    } catch (error) {
        console.error('Error in Speed Anomaly scenario:', error.message);
    }

    // --- Test Tourist 3: Geo-fencing Alert ---
    console.log('\n--- Scenario: Geo-fencing Alert ---');
    const tourist3Name = 'Simulated Zone Breaker';
    // Using a restricted zone from backend/routes/touristRoutes.js
    const restrictedZoneLat = 34.0522;
    const restrictedZoneLon = -118.2437; // Los Angeles, for zone1
    const restrictedZoneRadius = 500; // meters

    try {
        console.log('Registering Tourist 3...');
        const registerResponse3 = await callApi('/register', 'POST', {
            name: tourist3Name,
            passport_aadhaar: `ZONE${uuidv4().slice(0, 8)}`,
            emergency_contact: '9999999999',
            trip_itinerary: 'LA-San Diego'
        });
        const actualTourist3Id = registerResponse3.touristId;
        console.log(`Tourist 3 (${tourist3Name}) registered with ID: ${actualTourist3Id}`);

        console.log('Sending initial location update for Tourist 3 (outside zone)...');
        await callApi('/location', 'POST', { touristId: actualTourist3Id, latitude: restrictedZoneLat + 0.1, longitude: restrictedZoneLon + 0.1 });
        console.log('Tourist 3 status should be Safe.');

        console.log('Moving Tourist 3 into restricted zone...');
        await sleep(2 * 1000); // 2 seconds
        // Move just inside the zone
        await callApi('/location', 'POST', { touristId: actualTourist3Id, latitude: restrictedZoneLat + 0.001, longitude: restrictedZoneLon + 0.001 });
        console.log('Tourist 3 status should now be Zone Alert.');
        console.log(`Tourist 3 final location: Lat ${restrictedZoneLat + 0.001}, Lon ${restrictedZoneLon + 0.001}`);

    } catch (error) {
        console.error('Error in Geo-fencing scenario:', error.message);
    }

    // --- Test Tourist 4: Route Deviation ---
    console.log('\n--- Scenario: Route Deviation ---');
    const tourist4Name = 'Simulated Deviator';
    const delhiCoords = { lat: 28.6139, lon: 77.2090 };
    const agraCoords = { lat: 27.1767, lon: 78.0081 };
    const mumbaiCoords = { lat: 19.0760, lon: 72.8777 }; // Far from Delhi-Agra route

    try {
        console.log('Registering Tourist 4...');
        const registerResponse4 = await callApi('/register', 'POST', {
            name: tourist4Name,
            passport_aadhaar: `ROUTE${uuidv4().slice(0, 8)}`,
            emergency_contact: '1122334455',
            trip_itinerary: 'Delhi-Agra'
        });
        const actualTourist4Id = registerResponse4.touristId;
        console.log(`Tourist 4 (${tourist4Name}) registered with ID: ${actualTourist4Id}`);

        console.log('Sending initial location update for Tourist 4 (near Delhi)...');
        await callApi('/location', 'POST', { touristId: actualTourist4Id, latitude: delhiCoords.lat, longitude: delhiCoords.lon });
        console.log('Tourist 4 status should be Safe.');

        console.log('Moving Tourist 4 far off route (towards Mumbai instead of Agra)...');
        await sleep(2 * 1000); // 2 seconds
        // Move to a location that is clearly off-route but not an extreme jump
        await callApi('/location', 'POST', { touristId: actualTourist4Id, latitude: mumbaiCoords.lat + 0.1, longitude: mumbaiCoords.lon + 0.1 });
        console.log('Tourist 4 status should now be Route Deviation.');
        console.log(`Tourist 4 final location: Lat ${mumbaiCoords.lat + 0.1}, Lon ${mumbaiCoords.lon + 0.1}`);

    } catch (error) {
        console.error('Error in Route Deviation scenario:', error.message);
    }

    // --- Test Tourist 5: Location Anomaly (Sudden Drop-off) ---
    console.log('\n--- Scenario: Location Anomaly (Sudden Drop-off) ---');
    const tourist5Name = 'Simulated Teleporter';
    const startLat5 = 28.6139; // Delhi
    const startLon5 = 77.2090;
    const endLat5 = -33.8688; // Sydney
    const endLon5 = 151.2093;

    try {
        console.log('Registering Tourist 5...');
        const registerResponse5 = await callApi('/register', 'POST', {
            name: tourist5Name,
            passport_aadhaar: `TELEPORT${uuidv4().slice(0, 8)}`,
            emergency_contact: '5544332211',
            trip_itinerary: 'Delhi-Sydney'
        });
        const actualTourist5Id = registerResponse5.touristId;
        console.log(`Tourist 5 (${tourist5Name}) registered with ID: ${actualTourist5Id}`);

        console.log('Sending initial location update for Tourist 5 (in Delhi)...');
        await callApi('/location', 'POST', { touristId: actualTourist5Id, latitude: startLat5, longitude: startLon5 });
        console.log('Tourist 5 status should be Safe.');

        console.log('Simulating sudden drop-off (teleporting to Sydney)...');
        await sleep(2 * 1000); // 2 seconds
        await callApi('/location', 'POST', { touristId: actualTourist5Id, latitude: endLat5, longitude: endLon5 });
        console.log('Tourist 5 status should now be Location Anomaly.');
        console.log(`Tourist 5 final location: Lat ${endLat5}, Lon ${endLon5}`);

    } catch (error) {
        console.error('Error in Location Anomaly scenario:', error.message);
    }

    console.log('\nAnomaly simulation finished. Check the dashboard for status updates.');
}

simulateAnomalies();
