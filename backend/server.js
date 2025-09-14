const express = require('express');
const cors = require('cors');
const touristRoutes = require('./routes/touristRoutes');
const { initDb, getDb } = require('./database');
const { loadGeoFencingZones } = require('./routes/touristRoutes'); // Import the function

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Initialize database and load geo-fencing zones
async function startServer() {
    try {
        await initDb(); // Await database initialization
        await loadGeoFencingZones(); // Await loading geo-fencing zones
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1); // Exit if server fails to start
    }
}

// Call the async function to start the server
startServer();

// Function to clean up expired tourists
const cleanupExpiredTourists = () => {
    const db = getDb();
    const now = Date.now();
    db.run(`DELETE FROM tourists WHERE trip_end_date <= ?`, [now], function(err) {
        if (err) {
            console.error('Error cleaning up expired tourists:', err.message);
        } else if (this.changes > 0) {
            console.log(`Cleaned up ${this.changes} expired tourist(s).`);
        }
    });
};

// Schedule cleanup to run every 24 hours (86400000 milliseconds)
setInterval(cleanupExpiredTourists, 86400000);

// Run cleanup once on startup
cleanupExpiredTourists();

// API Routes
app.use('/api', touristRoutes);

// Basic anomaly detection rule: if no location update >15 mins -> flag tourist
// This would typically be a scheduled job, but for MVP, we'll keep it simple.
// For a real app, you'd have a more robust background process.


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
