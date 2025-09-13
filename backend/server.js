const express = require('express');
const cors = require('cors');
const touristRoutes = require('./routes/touristRoutes');
const { initDb, getDb } = require('./database');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Initialize database
initDb();

// API Routes
app.use('/api', touristRoutes);

// Basic anomaly detection rule: if no location update >15 mins -> flag tourist
// This would typically be a scheduled job, but for MVP, we'll keep it simple.
// For a real app, you'd have a more robust background process.
setInterval(() => {
    const db = getDb();
    if (db) {
        const fifteenMinutesAgo = Date.now() - (15 * 60 * 1000);
        db.all(`SELECT id, name FROM tourists WHERE last_location_update < ? AND status = 'Safe'`, [fifteenMinutesAgo], (err, rows) => {
            if (err) {
                console.error("Error flagging tourists:", err.message);
                return;
            }
            rows.forEach(tourist => {
                db.run(`UPDATE tourists SET status = 'Flagged' WHERE id = ?`, [tourist.id], function(updateErr) {
                    if (updateErr) {
                        console.error(`Error updating status for tourist ${tourist.name}:`, updateErr.message);
                    } else {
                        console.log(`Tourist ${tourist.name} (ID: ${tourist.id}) flagged due to no location update for >15 mins.`);
                    }
                });
            });
        });
    }
}, 60 * 1000); // Check every minute

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
