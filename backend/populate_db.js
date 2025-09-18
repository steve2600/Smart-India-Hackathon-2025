const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');

// --- Configuration ---
const DB_PATH = './tourist_safety.db';
const NUM_TOURISTS_TO_ADD = 150; // Increased for more density
const NUM_HOTSPOTS = 4;

// --- Data ---
const firstNames = ['Aarav', 'Sanya', 'Vikram', 'Priya', 'Rohan', 'Anika', 'Arjun', 'Diya', 'Liam', 'Olivia', 'Noah', 'Emma', 'Oliver', 'Ava', 'William', 'Sophia'];
const lastNames = ['Sharma', 'Gupta', 'Patel', 'Kumar', 'Singh', 'Das', 'Mehra', 'Jain', 'Smith', 'Jones', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Taylor'];

const locationsInIndia = [
    { city: 'Delhi', lat: 28.7041, lon: 77.1025 },
    { city: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { city: 'Bengaluru', lat: 12.9716, lon: 77.5946 },
    { city: 'Jaipur', lat: 26.9124, lon: 75.7873 },
    { city: 'Goa', lat: 15.2993, lon: 74.1240 },
    { city: 'Agra', lat: 27.1767, lon: 78.0081 },
    { city: 'Varanasi', lat: 25.3176, lon: 82.9739 },
    { city: 'Kolkata', lat: 22.5726, lon: 88.3639 },
    { city: 'Chennai', lat: 13.0827, lon: 80.2707 },
    { city: 'Hyderabad', lat: 17.3850, lon: 78.4867 },
    { city: 'Pune', lat: 18.5204, lon: 73.8567 },
    { city: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
    { city: 'Shimla', lat: 31.1048, lon: 77.1734 },
    { city: 'Manali', lat: 32.2432, lon: 77.1892 },
    { city: 'Rishikesh', lat: 30.0869, lon: 78.2676 },
    { city: 'Darjeeling', lat: 27.0360, lon: 88.2627 },
    // North-East India locations
    { city: 'Guwahati', lat: 26.1445, lon: 91.7362 },
    { city: 'Shillong', lat: 25.5788, lon: 91.8933 },
    { city: 'Imphal', lat: 24.8170, lon: 93.9532 },
    { city: 'Kohima', lat: 25.6750, lon: 94.1000 },
    { city: 'Aizawl', lat: 23.7271, lon: 92.7176 },
    { city: 'Agartala', lat: 23.8315, lon: 91.2868 },
    { city: 'Gangtok', lat: 27.3389, lon: 88.6065 },
    { city: 'Itanagar', lat: 27.0620, lon: 93.6167 }
];

const statuses = [
    { status: 'Safe', score: 100 },
    { status: 'Flagged', score: 60 },
    { status: 'Zone Alert', score: 40 },
    { status: 'Safe', score: 100 }, // Weight 'Safe' higher
    { status: 'Safe', score: 100 },
    { status: 'Panic', score: 0 },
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
    const sql = `INSERT INTO tourists (id, name, passport_aadhaar, emergency_contact, status, last_location_update, latitude, longitude, safety_score, trip_itinerary, trip_start_date, trip_end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    db.run(sql, Object.values(tourist), function (err) {
        if (err) {
            return console.error(`Error inserting ${tourist.name}:`, err.message);
        }
        console.log(`Successfully added ${tourist.name} to the database.`);
    });
};

console.log(`Generating and inserting ${NUM_TOURISTS_TO_ADD} new tourists...`);

// Create some hotspots
const hotspots = [];
for (let i = 0; i < NUM_HOTSPOTS; i++) {
    hotspots.push(getRandomItem(locationsInIndia));
}

console.log(`Selected hotspots: ${hotspots.map(h => h.city).join(', ')}`);

for (let i = 0; i < NUM_TOURISTS_TO_ADD; i++) {
    const name = `${getRandomItem(firstNames)} ${getRandomItem(lastNames)}`;
    
    // 70% of tourists will be in a hotspot, 30% will be random
    const location = Math.random() < 0.7 ? getRandomItem(hotspots) : getRandomItem(locationsInIndia);
    
    const statusInfo = getRandomItem(statuses);

    const now = Date.now();
    const tripStartDate = now - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000); // Random date within last 30 days
    const tripEndDate = now + Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000); // Random date within next 30 days

    const newTourist = {
        id: uuidv4(),
        name: name,
        passport_aadhaar: `DUMMY${Math.floor(100000 + Math.random() * 900000)}`,
        emergency_contact: `+91987654321${i}`,
        status: statusInfo.status,
        last_location_update: now - Math.floor(Math.random() * 600000), // Updated within last 10 mins
        latitude: location.lat + (Math.random() - 0.5) * 0.05, // Smaller jitter for denser clusters
        longitude: location.lon + (Math.random() - 0.5) * 0.05,
        safety_score: statusInfo.score,
        trip_itinerary: `Visiting ${location.city}`,
        trip_start_date: tripStartDate,
        trip_end_date: tripEndDate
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
