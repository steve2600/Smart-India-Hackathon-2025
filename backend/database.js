const sqlite3 = require('sqlite3').verbose();

let db;

function initDb() {
    db = new sqlite3.Database('./tourist_safety.db', (err) => {
        if (err) {
            console.error('Error connecting to database:', err.message);
        } else {
            console.log('Connected to the SQLite database.');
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
                trip_itinerary TEXT
            )`);
            db.run(`CREATE TABLE IF NOT EXISTS panic_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tourist_id TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                timestamp INTEGER NOT NULL,
                FOREIGN KEY (tourist_id) REFERENCES tourists(id)
            )`);
            console.log('Tables checked/created.');
        }
    });
}

function getDb() {
    return db;
}

module.exports = { initDb, getDb };
