const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');

// --- Configuration ---
const DB_PATH = './tourist_safety.db';
const NUM_TOURISTS_TO_ADD = 6;

// --- Data ---
const firstNames = ['Aarav', 'Sanya', 'Vikram', 'Priya', 'Rohan', 'Anika', 'Arjun', 'Diya'];
const lastNames = ['Sharma', 'Gupta', 'Patel', 'Kumar', 'Singh', 'Das', 'Mehra', 'Jain'];

const locationsInIndia = [
    { city: 'Delhi', lat: 28.7041, lon: 77.1025 },
    { city: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { city: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
    { city: 'Jaipur', lat: 26.9124, lon: 75.7873 },
    { city: 'Goa', lat: 15.2993, lon: 74.1240 },
    { city: 'Agra', lat: 27.1767, lon: 78.0081 },
    { city: 'Varanasi', lat: 25.3176, lon: 82.9739 },
    { city: 'Kolkata', lat: 22.5726, lon: 88.3639 },
];

const statuses = [
    { status: 'Safe', score: 100 },
    { status: 'Flagged', score: 60 },
    { status: 'Zone Alert', score: 40 },
    { status: 'Safe', score: 100 }, // Weight 'Safe' higher
    { status: 'Safe', score: 100 },
];

// --- Helper Functions ---
const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// --- Main Script ---
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
        return;
    }
    console.log('Connected to the tourist safety database.');
});

const insertTourist = (tourist) => {
    const sql = `INSERT INTO tourists (id, name, passport_aadhaar, emergency_contact, status, last_location_update, latitude, longitude, safety_score, trip_itinerary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, Object.values(tourist), function (err) {
        if (err) {
            return console.error(`Error inserting ${tourist.name}:`, err.message);
        }
        console.log(`Successfully added ${tourist.name} to the database.`);
    });
};

console.log(`Generating and inserting ${NUM_TOURISTS_TO_ADD} new tourists...`);

for (let i = 0; i < NUM_TOURISTS_TO_ADD; i++) {
    const name = `${getRandomItem(firstNames)} ${getRandomItem(lastNames)}`;
    const location = getRandomItem(locationsInIndia);
    const statusInfo = getRandomItem(statuses);

    const newTourist = {
        id: uuidv4(),
        name: name,
        passport_aadhaar: `DUMMY${Math.floor(100000 + Math.random() * 900000)}`,
        emergency_contact: `+91987654321${i}`,
        status: statusInfo.status,
        last_location_update: Date.now() - Math.floor(Math.random() * 600000), // Updated within last 10 mins
        latitude: location.lat + (Math.random() - 0.5) * 0.1, // Add slight jitter
        longitude: location.lon + (Math.random() - 0.5) * 0.1,
        safety_score: statusInfo.score,
        trip_itinerary: `Visiting ${location.city}`
    };

    insertTourist(newTourist);
}

// Close the database connection
db.close((err) => {
    if (err) {
        return console.error(err.message);
    }
    console.log('Closed the database connection.');
});
