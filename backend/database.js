const sqlite3 = require('sqlite3').verbose();

let db;

function initDb() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database('./tourist_safety.db', (err) => {
            if (err) {
                console.error('Error connecting to database:', err.message);
                reject(err);
            } else {
                console.log('Connected to the SQLite database.');
                db.serialize(() => { // Use serialize to ensure sequential execution
                    db.run(`CREATE TABLE IF NOT EXISTS tourists (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                passport_aadhaar TEXT NOT NULL UNIQUE,
                emergency_contact TEXT NOT NULL,
                status TEXT DEFAULT 'Safe',
                last_location_update INTEGER,
                latitude REAL,
                longitude REAL,
                safety_score REAL DEFAULT 100,
                trip_itinerary TEXT,
                trip_start_date INTEGER,
                trip_end_date INTEGER
            )`, (err) => {
                        if (err) console.error('Error creating tourists table:', err.message);
                    });
                    db.run(`CREATE TABLE IF NOT EXISTS panic_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tourist_id TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                timestamp INTEGER NOT NULL,
                FOREIGN KEY (tourist_id) REFERENCES tourists(id) ON DELETE CASCADE
            )`, (err) => {
                        if (err) console.error('Error creating panic_alerts table:', err.message);
                    });
                    db.run(`CREATE TABLE IF NOT EXISTS geofencing_zones (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                type TEXT TEXT NOT NULL, -- e.g., 'restricted', 'high-risk', 'safe'
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                radius REAL NOT NULL, -- in meters
                color TEXT,
                alert_message TEXT,
                risk_level INTEGER DEFAULT 1
            )`, (err) => {
                        if (err) console.error('Error creating geofencing_zones table:', err.message);
                        resolve(); // Resolve the promise after the last table is created
                    });
                    console.log('Tables checked/created.');
                });
            }
        });
    });
}

function getDb() {
    return db;
}

module.exports = { initDb, getDb };
