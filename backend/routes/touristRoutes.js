const express = require('express');
const router = express.Router();
const { getDb } = require('../database');
const { v4: uuidv4 } = require('uuid'); // For generating unique IDs

// Max speed threshold for anomaly detection (meters per second)
const MAX_SPEED_THRESHOLD_MPS = 70; // Roughly 250 km/h - adjust as needed

// Dummy restricted zones for geo-fencing (latitude, longitude, radius in meters)
const RESTRICTED_ZONES = [
    { id: 'zone1', name: 'Restricted Area A', latitude: 34.0522, longitude: -118.2437, radius: 500, color: 'red' },
    { id: 'zone2', name: 'High-Risk Zone B', latitude: 34.0000, longitude: -118.5000, radius: 1000, color: 'purple' },
];

// Helper function to calculate distance between two lat/lon points (Haversine formula)
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180; // φ, λ in radians
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    const d = R * c; // in metres
    return d;
}

// Helper function to calculate safety score based on status
function calculateSafetyScore(status) {
    switch (status) {
        case 'Safe':
            return 100;
        case 'Flagged': // Inactivity
            return 60;
        case 'Zone Alert': // Geo-fencing
            return 40;
        case 'Speed Anomaly':
            return 20;
        case 'Panic':
            return 0;
        case 'Alert': // Generic alert, if used
            return 50;
        default:
            return 80; // Default for unknown status
    }
}

// Dummy blockchain stub for ID verification
const verifyDigitalId = (id) => {
    // In a real scenario, this would interact with a blockchain or a digital ID verification service.
    // For MVP, we'll just simulate success.
    console.log(`Verifying digital ID: ${id}`);
    return true; // Always true for MVP
};

// Endpoint for user signup
router.post('/register', (req, res) => {
    const { name, passport_aadhaar, emergency_contact, trip_itinerary } = req.body;

    if (!name || !passport_aadhaar || !emergency_contact) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    if (!verifyDigitalId(passport_aadhaar)) {
        return res.status(400).json({ error: 'Digital ID verification failed.' });
    }

    const db = getDb();
    const id = uuidv4(); // Generate a unique ID for the tourist
    const last_location_update = Date.now();
    const safety_score = calculateSafetyScore('Safe'); // Initial score

    db.run(
        `INSERT INTO tourists (id, name, passport_aadhaar, emergency_contact, status, last_location_update, safety_score, trip_itinerary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, name, passport_aadhaar, emergency_contact, 'Safe', last_location_update, safety_score, trip_itinerary],
        function (err) {
            if (err) {
                console.error('Error during registration:', err.message);
                return res.status(500).json({ error: 'Could not register tourist.', details: err.message });
            }
            res.status(201).json({ message: 'Tourist registered successfully.', touristId: id });
        }
    );
});

// Endpoint for panic alerts
router.post('/panic', (req, res) => {
    const { touristId, latitude, longitude } = req.body;

    if (!touristId || !latitude || !longitude) {
        return res.status(400).json({ error: 'Tourist ID, latitude, and longitude are required.' });
    }

    const db = getDb();
    const timestamp = Date.now();

    // Log location and timestamp
    db.run(
        `INSERT INTO panic_alerts (tourist_id, latitude, longitude, timestamp) VALUES (?, ?, ?, ?)`,
        [touristId, latitude, longitude, timestamp],
        function (err) {
            if (err) {
                console.error('Error logging panic alert:', err.message);
                return res.status(500).json({ error: 'Could not log panic alert.', details: err.message });
            }
            // Update tourist status to 'Panic' and last location update
            const newStatus = 'Panic';
            const safety_score = calculateSafetyScore(newStatus);
            db.run(
                `UPDATE tourists SET status = ?, last_location_update = ?, latitude = ?, longitude = ?, safety_score = ? WHERE id = ?`,
                [newStatus, timestamp, latitude, longitude, safety_score, touristId],
                function (updateErr) {
                    if (updateErr) {
                        console.error('Error updating tourist status for panic:', updateErr.message);
                    }
                }
            );
            res.status(200).json({ message: 'Panic alert logged successfully.', alertId: this.lastID });
        }
    );
});

// Endpoint for location updates
router.post('/location', (req, res) => {
    const { touristId, latitude, longitude } = req.body;

    if (!touristId || latitude === undefined || longitude === undefined) {
        return res.status(400).json({ error: 'Tourist ID, latitude, and longitude are required.' });
    }

    const db = getDb();
    const newTimestamp = Date.now();

    db.get(`SELECT latitude, longitude, last_location_update, status FROM tourists WHERE id = ?`, [touristId], (err, row) => {
        if (err) {
            console.error('Error fetching previous location for anomaly detection:', err.message);
            return res.status(500).json({ error: 'Could not fetch previous location.' });
        }

        let currentStatus = row ? row.status : 'Safe'; // Default to Safe if no row or status
        let newStatus = currentStatus;

        if (row && row.latitude !== null && row.longitude !== null && row.last_location_update !== null) {
            const prevLat = row.latitude;
            const prevLon = row.longitude;
            const prevTimestamp = row.last_location_update;

            const distance = getDistance(prevLat, prevLon, latitude, longitude);
            const timeElapsedSeconds = (newTimestamp - prevTimestamp) / 1000;

            if (timeElapsedSeconds > 0) {
                const speed = distance / timeElapsedSeconds; // meters per second

                if (speed > MAX_SPEED_THRESHOLD_MPS) {
                    newStatus = 'Speed Anomaly';
                    console.log(`Tourist ${touristId} detected with Speed Anomaly: ${speed.toFixed(2)} m/s`);
                    // Optionally log this anomaly to panic_alerts or a new anomaly_alerts table
                }
            }
        }

        // --- Geo-fencing Check (only if not already a Speed Anomaly) ---
        if (newStatus !== 'Speed Anomaly') {
            let isInRestrictedZone = false;
            let zoneName = '';
            for (const zone of RESTRICTED_ZONES) {
                const distance = getDistance(latitude, longitude, zone.latitude, zone.longitude);
                if (distance < zone.radius) {
                    isInRestrictedZone = true;
                    zoneName = zone.name;
                    break;
                }
            }

            if (isInRestrictedZone) {
                newStatus = 'Zone Alert';
                console.log(`Tourist ${touristId} entered restricted zone: ${zoneName}`);
            } else if (currentStatus === 'Zone Alert') { // Revert from Zone Alert if no longer in zone
                newStatus = 'Safe';
                console.log(`Tourist ${touristId} left restricted zone.`);
            }
        }

        // --- Inactivity Check (only if not already a Speed Anomaly or Zone Alert) ---
        // This is handled by the setInterval in server.js, so we don't need to duplicate here
        // However, if the status was previously Flagged (due to inactivity) and now they are moving,
        // we might want to revert it to Safe, unless a new anomaly is detected.
        if (newStatus === currentStatus && currentStatus === 'Flagged') {
             // If they were flagged for inactivity but now sent an update, set to Safe
             newStatus = 'Safe';
             console.log(`Tourist ${touristId} is no longer inactive.`);
        }

        // Calculate safety score based on the final determined status
        const safety_score = calculateSafetyScore(newStatus);

        // Final update to the database
        db.run(
            `UPDATE tourists SET latitude = ?, longitude = ?, last_location_update = ?, status = ?, safety_score = ? WHERE id = ?`,
            [latitude, longitude, newTimestamp, newStatus, safety_score, touristId],
            function (updateErr) {
                if (updateErr) {
                    console.error('Error updating location and status:', updateErr.message);
                    return res.status(500).json({ error: 'Could not update location and status.' });
                }
                res.status(200).json({ message: 'Location and status updated successfully.', newStatus: newStatus, safetyScore: safety_score, notification: 'You have entered a restricted zone. Please exercise caution.' });
            }
        );
    });
});

// Endpoint to get all tourists (for dashboard)
router.get('/tourists', (req, res) => {
    const db = getDb();
    db.all('SELECT id, name, status, emergency_contact, last_location_update, latitude, longitude, safety_score, trip_itinerary FROM tourists', [], (err, rows) => {
        if (err) {
            console.error('Error fetching tourists:', err.message);
            return res.status(500).json({ error: 'Could not fetch tourists.', details: err.message });
        }
        res.status(200).json(rows);
    });
});

// Endpoint to get all panic alerts (for dashboard)
router.get('/panic-alerts', (req, res) => {
    const db = getDb();
    db.all('SELECT pa.*, t.name as tourist_name FROM panic_alerts pa JOIN tourists t ON pa.tourist_id = t.id', [], (err, rows) => {
        if (err) {
            console.error('Error fetching panic alerts:', err.message);
            return res.status(500).json({ error: 'Could not fetch panic alerts.', details: err.message });
        }
        res.status(200).json(rows);
    });
});

module.exports = router;
