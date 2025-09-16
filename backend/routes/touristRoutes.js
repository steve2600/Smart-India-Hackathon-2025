const express = require('express');
const router = express.Router();
const { getDb } = require('../database');
const { v4: uuidv4 } = require('uuid');
const fetch = require('node-fetch');


const MAX_SPEED_THRESHOLD_MPS = 70;
const ROUTE_DEVIATION_THRESHOLD_METERS = 50000;
const INACTIVITY_FLAG_THRESHOLD_MS = 15 * 60 * 1000;
const PROLONGED_INACTIVITY_THRESHOLD_MS = 60 * 60 * 1000;
const SUDDEN_DROP_OFF_DISTANCE_METERS = 500 * 1000;

let dynamicGeoFencingZones = [];

const CITY_COORDINATES = {
  delhi: { lat: 28.6139, lon: 77.2090 },
  mumbai: { lat: 19.0760, lon: 72.8777 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  goa: { lat: 15.2993, lon: 74.1240 },
  agra: { lat: 27.1767, lon: 78.0081 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  chennai: { lat: 13.0827, lon: 80.2707 }
};

function getDistance(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return Infinity;
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const { spawn } = require('child_process');

function calculateSafetyScore(f) {
  let score = 100;
  if (f.is_deviating_from_route) score -= 15;
  if (f.is_in_high_risk_zone) score -= (15 + f.zone_risk_level);
  if (f.is_night_movement) score -= 10;
  if (f.is_inactive) score -= 10;
  if (f.is_speeding) score -= 10;
  return Math.max(0, score);
}

async function loadGeoFencingZones() {
  const db = getDb();
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM geofencing_zones', [], (err, rows) => {
      if (err) {
        console.error('Error loading geo-fencing zones:', err.message);
        dynamicGeoFencingZones = [];
        return reject(err);
      }
      dynamicGeoFencingZones = rows || [];
      console.log(`Loaded ${dynamicGeoFencingZones.length} geo-fencing zones.`);
      resolve();
    });
  });
}

const verifyDigitalId = (id) => {
  console.log(`Verifying digital ID: ${id}`);
  return true;
};

router.post('/register', (req, res) => {
  const { name, passport_aadhaar, emergency_contact, trip_itinerary, trip_start_date, trip_end_date } = req.body;
  if (!name || !passport_aadhaar || !emergency_contact) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!verifyDigitalId(passport_aadhaar)) {
    return res.status(400).json({ error: 'Digital ID verification failed.' });
  }
  const db = getDb();
  const id = uuidv4();
  const last_location_update = Date.now();
  const safety_score = calculateSafetyScore('Safe');
  db.run(
    `INSERT INTO tourists (id, name, passport_aadhaar, emergency_contact, status, last_location_update, safety_score, trip_itinerary, trip_start_date, trip_end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, passport_aadhaar, emergency_contact, 'Safe', last_location_update, safety_score, trip_itinerary || null, trip_start_date || null, trip_end_date || null],
    function (err) {
      if (err) {
        console.error('Error during registration:', err.message);
        return res.status(500).json({ error: 'Could not register tourist.', details: err.message });
      }
      res.status(201).json({ message: 'Tourist registered successfully.', touristId: id });
    }
  );
});

router.post('/panic', (req, res) => {
  const { touristId, latitude, longitude } = req.body;
  if (!touristId || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Tourist ID, latitude, and longitude are required.' });
  }
  const db = getDb();
  const timestamp = Date.now();
  db.run(
    `INSERT INTO panic_alerts (tourist_id, latitude, longitude, timestamp) VALUES (?, ?, ?, ?)`,
    [touristId, latitude, longitude, timestamp],
    function (err) {
      if (err) {
        console.error('Error logging panic alert:', err.message);
        return res.status(500).json({ error: 'Could not log panic alert.', details: err.message });
      }
      const newStatus = 'Panic';
      const safety_score = calculateSafetyScore(newStatus);
      db.run(
        `UPDATE tourists SET status = ?, last_location_update = ?, latitude = ?, longitude = ?, safety_score = ? WHERE id = ?`,
        [newStatus, timestamp, latitude, longitude, safety_score, touristId],
        (updateErr) => {
          if (updateErr) console.error('Error updating tourist status for panic:', updateErr.message);
        }
      );
      res.status(200).json({ message: 'Panic alert logged successfully.', alertId: this.lastID });
    }
  );
});



const cityCoordinatesCache = {};

async function getCityCoordinates(city) {
  if (cityCoordinatesCache[city]) {
    return cityCoordinatesCache[city];
  }

  if (CITY_COORDINATES[city]) {
    return CITY_COORDINATES[city];
  }

  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${city}&format=json&limit=1`);
    const data = await response.json();
    if (data && data.length > 0) {
      const coords = { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
      cityCoordinatesCache[city] = coords;
      return coords;
    }
  } catch (error) {
    console.error(`Failed to geocode city ${city}:`, error);
  }

  return null;
}

router.post('/location', async (req, res) => {
  const { touristId, latitude, longitude } = req.body;
  if (!touristId || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Tourist ID, latitude, and longitude are required.' });
  }
  const db = getDb();
  const newTimestamp = Date.now();
  db.get(`SELECT * FROM tourists WHERE id = ?`, [touristId], async (err, tourist) => {
    if (err) {
      console.error('DB error fetching tourist:', err.message);
      return res.status(500).json({ error: 'Database error while fetching tourist.' });
    }
    if (!tourist) {
      return res.status(404).json({ error: 'Tourist not found.' });
    }
    let newStatus = tourist.status || 'Safe';
    let anomalyDetected = false;
    if (tourist.status === 'Panic') {
      // keep Panic until manual clear, but still update location below
    } else {
      const lastLat = tourist.latitude;
      const lastLon = tourist.longitude;
      const timeElapsedMs = newTimestamp - (tourist.last_location_update || newTimestamp);
      const timeElapsedSeconds = Math.max(timeElapsedMs / 1000, 1);
      if (lastLat != null && lastLon != null) {
        const distanceMoved = getDistance(lastLat, lastLon, latitude, longitude);
        if (distanceMoved > SUDDEN_DROP_OFF_DISTANCE_METERS) {
          newStatus = 'Location Anomaly';
          anomalyDetected = true;
          console.log(`Tourist ${touristId} Location Anomaly: moved ${(distanceMoved / 1000).toFixed(1)} km`);
        }
      }
      if (!anomalyDetected && timeElapsedMs > PROLONGED_INACTIVITY_THRESHOLD_MS) {
        newStatus = 'Silent';
        anomalyDetected = true;
        console.log(`Tourist ${touristId} detected as Silent`);
      }
      if (!anomalyDetected) {
        const lastLatDefined = lastLat != null && lastLon != null;
        const distance = lastLatDefined ? getDistance(lastLat, lastLon, latitude, longitude) : 0;
        const speed = distance / timeElapsedSeconds;
        if (lastLatDefined && speed > MAX_SPEED_THRESHOLD_MPS) {
          newStatus = 'Speed Anomaly';
          anomalyDetected = true;
          console.log(`Tourist ${touristId} Speed Anomaly: ${speed.toFixed(2)} m/s`);
        }
      }
      if (!anomalyDetected) {
        const enteredZone = dynamicGeoFencingZones.find(zone => {
          if (zone.latitude == null || zone.longitude == null || zone.radius == null) return false;
          const d = getDistance(latitude, longitude, zone.latitude, zone.longitude);
          return d <= zone.radius;
        });
        if (enteredZone) {
          newStatus = enteredZone.type === 'restricted' ? 'Zone Alert' : 'Zone Alert';
          anomalyDetected = true;
          console.log(`Tourist ${touristId} entered zone: ${enteredZone.name || enteredZone.id}`);
        }
      }
      if (!anomalyDetected && tourist.trip_itinerary) {
        const itinerary = String(tourist.trip_itinerary).toLowerCase().split(/\s*-\s*|\s*,\s*/).map(s => s.trim()).filter(Boolean);
        if (itinerary.length > 0) {
          let minDistance = Infinity;
          for (const city of itinerary) {
            const cityCoords = await getCityCoordinates(city);
            if (cityCoords) {
              const distance = getDistance(latitude, longitude, cityCoords.lat, cityCoords.lon);
              if (distance < minDistance) {
                minDistance = distance;
              }
            }
          }

          if (minDistance > ROUTE_DEVIATION_THRESHOLD_METERS) {
            newStatus = 'Route Deviation';
            anomalyDetected = true;
            console.log(`Tourist ${touristId} Route Deviation from itinerary`);
          }
        }
      }
      if (!anomalyDetected && timeElapsedMs > INACTIVITY_FLAG_THRESHOLD_MS) {
        newStatus = 'Flagged';
        anomalyDetected = true;
        console.log(`Tourist ${touristId} flagged due to inactivity`);
      }
      const criticalStatuses = ['Panic', 'Location Anomaly', 'Silent'];
      if (!anomalyDetected && !criticalStatuses.includes(tourist.status)) {
        newStatus = 'Safe';
      }
    }
    const is_deviating_from_route = newStatus === 'Route Deviation';
    const enteredZone = dynamicGeoFencingZones.find(zone => {
      if (zone.latitude == null || zone.longitude == null || zone.radius == null) return false;
      const d = getDistance(latitude, longitude, zone.latitude, zone.longitude);
      return d <= zone.radius;
    });
    const is_in_high_risk_zone = newStatus === 'Zone Alert';
    const zone_risk_level = is_in_high_risk_zone && enteredZone ? enteredZone.risk_level : 0;
    const hour = new Date().getHours();
    const is_night_movement = hour >= 22 || hour <= 6;
    const is_inactive = newStatus === 'Silent' || newStatus === 'Flagged';
    const is_speeding = newStatus === 'Speed Anomaly';

    const features = {
      is_deviating_from_route,
      is_in_high_risk_zone,
      zone_risk_level,
      is_night_movement,
      is_inactive,
      is_speeding
    };

    const safety_score = calculateSafetyScore(features);
    const locationChanged = (tourist.latitude !== latitude) || (tourist.longitude !== longitude);
    if (newStatus !== tourist.status || locationChanged) {
      db.run(
        `UPDATE tourists SET latitude = ?, longitude = ?, last_location_update = ?, status = ?, safety_score = ? WHERE id = ?`,
        [latitude, longitude, newTimestamp, newStatus, safety_score, touristId],
        (updateErr) => {
          if (updateErr) {
            console.error('Error updating location and status:', updateErr.message);
            return res.status(500).json({ error: 'Could not update location and status.' });
          }
          if (newStatus !== tourist.status) {
            console.log(`Tourist ${touristId} status changed from ${tourist.status} to ${newStatus}`);
          }
          res.status(200).json({ message: 'Location and status updated successfully.', newStatus, safetyScore: safety_score });
        }
      );
    } else {
      res.status(200).json({ message: 'Location and status already up to date.', newStatus, safetyScore: safety_score });
    }
  });
});

router.get('/tourists', (req, res) => {
  const db = getDb();
  db.all(
    'SELECT id, name, status, emergency_contact, last_location_update, latitude, longitude, safety_score, trip_itinerary, trip_start_date, trip_end_date FROM tourists',
    [],
    (err, rows) => {
      if (err) {
        console.error('Error fetching tourists:', err.message);
        return res.status(500).json({ error: 'Could not fetch tourists.', details: err.message });
      }
      res.status(200).json(rows);
    }
  );
});

router.get('/tourists/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  db.get('SELECT * FROM tourists WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching tourist:', err.message);
      return res.status(500).json({ error: 'Could not fetch tourist.', details: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Tourist not found.' });
    }
    res.status(200).json(row);
  });
});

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

router.post('/tourists/:id/extend-trip', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  db.run(`UPDATE tourists SET trip_end_date = COALESCE(trip_end_date, 0) + 86400000 WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Could not extend trip duration.', details: err.message });
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Tourist not found.' });
    res.status(200).json({ message: 'Trip duration extended successfully.' });
  });
});

router.post('/tourists/:id/reduce-trip', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  db.run(`UPDATE tourists SET trip_end_date = COALESCE(trip_end_date, 0) - 86400000 WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Could not reduce trip duration.', details: err.message });
    }
    if (this.changes === 0) return res.status(404).json({ error: 'Tourist not found.' });
    res.status(200).json({ message: 'Trip duration reduced successfully.' });
  });
});

router.get('/efir/:touristId', (req, res) => {
  const { touristId } = req.params;
  const db = getDb();
  db.get(`SELECT * FROM tourists WHERE id = ?`, [touristId], (err, tourist) => {
    if (err) {
      console.error('Error fetching tourist for E-FIR:', err.message);
      return res.status(500).json({ error: 'Database error while fetching tourist data.' });
    }
    if (!tourist) {
      return res.status(404).json({ error: 'Tourist not found.' });
    }
    const report = `
********************************************************
*** ELECTRONIC FIRST INFORMATION REPORT (E-FIR)  ***
********************************************************

Generated On: ${new Date().toISOString()}

--- INCIDENT DETAILS ---
Incident Type: Missing Person / Tourist in Distress
Reported By:   Smart Tourist Safety Monitoring System
Status:        ${tourist.status}

--- TOURIST INFORMATION ---
Name:              ${tourist.name}
Tourist ID:        ${tourist.id}
Passport/Aadhaar:  ${tourist.passport_aadhaar}
Emergency Contact: ${tourist.emergency_contact}
Trip Itinerary:    ${tourist.trip_itinerary || 'N/A'}

--- LAST KNOWN INFORMATION ---
Last Update Time:  ${new Date(tourist.last_location_update || Date.now()).toLocaleString()}
Last Known Coords: Lat: ${tourist.latitude || 'N/A'}, Lon: ${tourist.longitude || 'N/A'}

--- ACTION REQUIRED ---
This is an auto-generated report. Immediate investigation is required.
Please verify the details and initiate standard operating procedures
for a missing person or tourist in distress.

********************************************************
`;
    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename=EFIR-Report-${tourist.id}.txt`);
    res.status(200).send(report);
  });
});

router.get('/geofencing-zones', (req, res) => {
  const db = getDb();
  db.all('SELECT * FROM geofencing_zones', [], (err, rows) => {
    if (err) {
      console.error('Error fetching geo-fencing zones:', err.message);
      return res.status(500).json({ error: 'Could not fetch geo-fencing zones.', details: err.message });
    }
    res.status(200).json(rows);
  });
});

router.post('/geofencing-zones', (req, res) => {
  const { name, type, latitude, longitude, radius, color, alert_message, risk_level } = req.body;
  if (!name || !type || latitude === undefined || longitude === undefined || radius === undefined) {
    return res.status(400).json({ error: 'Name, type, latitude, longitude, and radius are required.' });
  }
  const db = getDb();
  const id = uuidv4();
  db.run(
    `INSERT INTO geofencing_zones (id, name, type, latitude, longitude, radius, color, alert_message, risk_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, name, type, latitude, longitude, radius, color || null, alert_message || null, risk_level || 1],
    function (err) {
      if (err) {
        console.error('Error creating geo-fencing zone:', err.message);
        return res.status(500).json({ error: 'Could not create geo-fencing zone.', details: err.message });
      }
      loadGeoFencingZones()
        .then(() => res.status(201).json({ message: 'Geo-fencing zone created successfully.', zoneId: id }))
        .catch((loadErr) => {
          console.error('Error reloading zones after creation:', loadErr.message);
          res.status(201).json({ message: 'Geo-fencing zone created successfully, but failed to reload zones.', zoneId: id });
        });
    }
  );
});

router.put('/geofencing-zones/:id', (req, res) => {
  const { id } = req.params;
  const { name, type, latitude, longitude, radius, color, alert_message, risk_level } = req.body;
  if (!name || !type || latitude === undefined || longitude === undefined || radius === undefined) {
    return res.status(400).json({ error: 'Name, type, latitude, longitude, and radius are required.' });
  }
  const db = getDb();
  db.run(
    `UPDATE geofencing_zones SET name = ?, type = ?, latitude = ?, longitude = ?, radius = ?, color = ?, alert_message = ?, risk_level = ? WHERE id = ?`,
    [name, type, latitude, longitude, radius, color || null, alert_message || null, risk_level || 1, id],
    function (err) {
      if (err) {
        console.error('Error updating geo-fencing zone:', err.message);
        return res.status(500).json({ error: 'Could not update geo-fencing zone.', details: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Geo-fencing zone not found.' });
      }
      loadGeoFencingZones()
        .then(() => res.status(200).json({ message: 'Geo-fencing zone updated successfully.' }))
        .catch((loadErr) => {
          console.error('Error reloading zones after update:', loadErr.message);
          res.status(200).json({ message: 'Geo-fencing zone updated successfully, but failed to reload zones.' });
        });
    }
  );
});

router.delete('/geofencing-zones/:id', (req, res) => {
  const { id } = req.params;
  const db = getDb();
  db.run(`DELETE FROM geofencing_zones WHERE id = ?`, [id], function (err) {
    if (err) {
      console.error('Error deleting geo-fencing zone:', err.message);
      return res.status(500).json({ error: 'Could not delete geo-fencing zone.', details: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Geo-fencing zone not found.' });
    }
    loadGeoFencingZones()
      .then(() => res.status(200).json({ message: 'Geo-fencing zone deleted successfully.' }))
      .catch((loadErr) => {
        console.error('Error reloading zones after deletion:', loadErr.message);
        res.status(200).json({ message: 'Geo-fencing zone deleted successfully, but failed to reload zones.' });
      });
  });
});

// Analytics Endpoints
router.get('/analytics/tourists/total', (req, res) => {
  const db = getDb();
  db.get('SELECT COUNT(*) as total_tourists FROM tourists', [], (err, row) => {
    if (err) {
      console.error('Error fetching total tourists:', err.message);
      return res.status(500).json({ error: 'Could not fetch total tourists.' });
    }
    res.status(200).json(row);
  });
});

router.get('/analytics/tourists/active', (req, res) => {
  const db = getDb();
  const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
  db.get('SELECT COUNT(*) as active_tourists FROM tourists WHERE last_location_update > ?', [twentyFourHoursAgo], (err, row) => {
    if (err) {
      console.error('Error fetching active tourists:', err.message);
      return res.status(500).json({ error: 'Could not fetch active tourists.' });
    }
    res.status(200).json(row);
  });
});

router.get('/analytics/alerts/total', (req, res) => {
  const db = getDb();
  db.get('SELECT COUNT(*) as total_alerts FROM panic_alerts', [], (err, row) => {
    if (err) {
      console.error('Error fetching total alerts:', err.message);
      return res.status(500).json({ error: 'Could not fetch total alerts.' });
    }
    res.status(200).json(row);
  });
});

router.get('/analytics/alerts/recent', (req, res) => {
  const db = getDb();
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  db.all('SELECT * FROM panic_alerts WHERE timestamp > ? ORDER BY timestamp DESC', [sevenDaysAgo], (err, rows) => {
    if (err) {
      console.error('Error fetching recent alerts:', err.message);
      return res.status(500).json({ error: 'Could not fetch recent alerts.' });
    }
    res.status(200).json(rows);
  });
});

router.get('/analytics/zones/activity', (req, res) => {
  const db = getDb();
  // For a simple prototype, just return all zones with their basic info
  db.all('SELECT id, name, type, risk_level FROM geofencing_zones', [], (err, rows) => {
    if (err) {
      console.error('Error fetching zone activity:', err.message);
      return res.status(500).json({ error: 'Could not fetch zone activity.' });
    }
    res.status(200).json(rows);
  });
});

router.get('/analytics/alerts/status-distribution', (req, res) => {
  const db = getDb();
  db.all('SELECT t.status, COUNT(pa.id) as count FROM panic_alerts pa JOIN tourists t ON pa.tourist_id = t.id GROUP BY t.status', [], (err, rows) => {
    if (err) {
      console.error('Error fetching alert status distribution:', err.message);
      return res.status(500).json({ error: 'Could not fetch alert status distribution.' });
    }
    res.status(200).json(rows);
  });
});

router.get('/analytics/tourists/status-distribution', (req, res) => {
  const db = getDb();
  db.all('SELECT status, COUNT(*) as count FROM tourists GROUP BY status', [], (err, rows) => {
    if (err) {
      console.error('Error fetching tourist status distribution:', err.message);
      return res.status(500).json({ error: 'Could not fetch tourist status distribution.' });
    }
    res.status(200).json(rows);
  });
});

router.get('/analytics/alerts/historical', (req, res) => {
  const db = getDb();
  db.all("SELECT STRFTIME('%Y-%m', timestamp / 1000, 'unixepoch') as month, COUNT(*) as count FROM panic_alerts GROUP BY month ORDER BY month", [], (err, rows) => {
    if (err) {
      console.error('Error fetching historical alerts:', err.message);
      return res.status(500).json({ error: 'Could not fetch historical alerts.' });
    }
    res.status(200).json(rows);
  });
});

module.exports = () => router; // Export a function that returns the router
module.exports.loadGeoFencingZones = loadGeoFencingZones;

loadGeoFencingZones().catch(() => {
  console.warn('Initial load of geo-fencing zones failed; continuing with empty zone list.');
});
