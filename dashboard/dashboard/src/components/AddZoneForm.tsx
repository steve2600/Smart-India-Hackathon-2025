import React, { useState, useEffect } from 'react';
import {
    Button,
    TextField,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Select,
    InputLabel,
    FormControl,
    Box
} from '@mui/material';
import { createZone, updateZone, GeoFencingZone } from '../services/api'; // Import updateZone and GeoFencingZone

interface AddZoneFormProps {
    open: boolean;
    onClose: () => void;
    onZoneAdded: () => void; // This callback is now also used for 'onZoneEdited'
    initialData?: GeoFencingZone; // Optional prop for editing existing zones
}

const AddZoneForm: React.FC<AddZoneFormProps> = ({ open, onClose, onZoneAdded, initialData }) => {
    const [name, setName] = useState('');
    const [type, setType] = useState('restricted');
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');
    const [radius, setRadius] = useState('');
    const [color, setColor] = useState('');
    const [alertMessage, setAlertMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (initialData) {
            setName(initialData.name);
            setType(initialData.type);
            setLatitude(initialData.latitude.toString());
            setLongitude(initialData.longitude.toString());
            setRadius(initialData.radius.toString());
            setColor(initialData.color || '');
            setAlertMessage(initialData.alert_message || '');
        } else {
            // Reset form for adding new zone
            setName('');
            setType('restricted');
            setLatitude('');
            setLongitude('');
            setRadius('');
            setColor('');
            setAlertMessage('');
        }
        setError(null); // Clear errors on dialog open/initialData change
    }, [initialData, open]); // Re-run when initialData or open prop changes

    const handleSubmit = async () => {
        setError(null);
        setLoading(true);
        try {
            const zoneData = {
                name,
                type,
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude),
                radius: parseFloat(radius),
                color: color || undefined,
                alert_message: alertMessage || undefined,
            };

            if (initialData && initialData.id) {
                // Update existing zone
                await updateZone(initialData.id, zoneData);
            } else {
                // Create new zone
                await createZone(zoneData);
            }
            onZoneAdded(); // Notify parent that a zone was added/edited
            onClose(); // Close the form
        } catch (err: any) {
            setError(err.message || 'Failed to save zone.');
        } finally {
            setLoading(false);
        }
    };

    const dialogTitle = initialData ? 'Edit Geo-fencing Zone' : 'Add New Geo-fencing Zone';
    const submitButtonText = initialData ? 'Save Changes' : 'Add Zone';

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    margin="dense"
                    label="Zone Name"
                    type="text"
                    fullWidth
                    variant="outlined"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <FormControl fullWidth variant="outlined" sx={{ mb: 2 }}>
                    <InputLabel>Zone Type</InputLabel>
                    <Select
                        value={type}
                        label="Zone Type"
                        onChange={(e) => setType(e.target.value)}
                    >
                        <MenuItem value="restricted">Restricted</MenuItem>
                        <MenuItem value="high-risk">High-Risk</MenuItem>
                        <MenuItem value="safe">Safe</MenuItem>
                        <MenuItem value="custom">Custom</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    margin="dense"
                    label="Latitude"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Longitude"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Radius (meters)"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={radius}
                    onChange={(e) => setRadius(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Color (e.g., red, blue, #FF0000)"
                    type="text"
                    fullWidth
                    variant="outlined"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    sx={{ mb: 2 }}
                />
                <TextField
                    margin="dense"
                    label="Alert Message (optional)"
                    type="text"
                    fullWidth
                    multiline
                    rows={3}
                    variant="outlined"
                    value={alertMessage}
                    onChange={(e) => setAlertMessage(e.target.value)}
                    sx={{ mb: 2 }}
                />
                {error && <Box sx={{ color: 'error.main', mb: 2 }}>{error}</Box>}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary">
                    Cancel
                </Button>
                <Button onClick={handleSubmit} color="primary" disabled={loading}>
                    {loading ? 'Saving...' : submitButtonText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddZoneForm;