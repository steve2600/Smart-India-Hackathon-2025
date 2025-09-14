import React from 'react';
import { Tourist } from '../services/api';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    Typography,
    Box,
    TextField
} from '@mui/material';

interface EFIRModalProps {
    open: boolean;
    onClose: () => void;
    tourist: Tourist | null;
}

const EFIRModal: React.FC<EFIRModalProps> = ({ open, onClose, tourist }) => {
    if (!tourist) {
        return null;
    }

    const handleGenerateReport = () => {
        if (!tourist) return;
        // The backend endpoint will trigger a file download directly
        window.location.href = `http://localhost:3002/api/efir/${tourist.id}`;
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>Generate E-FIR for {tourist.name}</DialogTitle>
            <DialogContent dividers>
                <DialogContentText gutterBottom>
                    Review the details below before simulating E-FIR submission.
                </DialogContentText>

                <Box sx={{ mb: 2 }}>
                    <Typography variant="h6" gutterBottom>Tourist Details</Typography>
                    <TextField label="Tourist ID" value={tourist.id} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Name" value={tourist.name} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Passport/Aadhaar" value={tourist.passport_aadhaar || 'N/A'} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Emergency Contact" value={tourist.emergency_contact} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Trip Itinerary" value={tourist.trip_itinerary || 'N/A'} fullWidth margin="dense" InputProps={{ readOnly: true }} multiline rows={2} /> {/* New field for Trip Itinerary */}
                    <TextField label="Status" value={tourist.status} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Last Location Update" value={new Date(tourist.last_location_update).toLocaleString()} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Last Known Location" value={`Lat: ${tourist.latitude || 'N/A'}, Lon: ${tourist.longitude || 'N/A'}`} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                </Box>

                <Box sx={{ mb: 2 }}>
                    <Typography variant="h6" gutterBottom>Incident Details (Placeholder)</Typography>
                    <TextField label="Incident Type" value="Missing Person" fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Date/Time of Incident" value={new Date().toLocaleString()} fullWidth margin="dense" InputProps={{ readOnly: true }} />
                    <TextField label="Description" multiline rows={3} fullWidth margin="dense" defaultValue="Tourist reported as potentially missing or in distress based on system alerts." />
                </Box>

                <Box>
                    <Typography variant="h6" gutterBottom>Police Station (Placeholder)</Typography>
                    <TextField label="Jurisdiction" value="Local Police Station" fullWidth margin="dense" InputProps={{ readOnly: true }} />
                </Box>

            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary">
                    Cancel
                </Button>
                <Button onClick={handleGenerateReport} color="error" variant="contained">
                    Generate & Download Report
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EFIRModal;