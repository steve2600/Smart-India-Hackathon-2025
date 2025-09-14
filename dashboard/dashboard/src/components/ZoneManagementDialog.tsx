import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    IconButton,
    Typography,
    Box,
    CircularProgress,
    Alert as MuiAlert
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { fetchGeoFencingZones, deleteZone, GeoFencingZone } from '../services/api';
import AddZoneForm from './AddZoneForm'; // Re-use for editing

interface ZoneManagementDialogProps {
    open: boolean;
    onClose: () => void;
    onZonesUpdated: () => void; // Callback for when zones are added/deleted/modified
}

const ZoneManagementDialog: React.FC<ZoneManagementDialogProps> = ({ open, onClose, onZonesUpdated }) => {
    const [zones, setZones] = useState<GeoFencingZone[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [selectedZoneForEdit, setSelectedZoneForEdit] = useState<GeoFencingZone | null>(null);

    const loadZones = async () => {
        setLoading(true);
        setError(null);
        try {
            const fetchedZones = await fetchGeoFencingZones();
            setZones(fetchedZones);
        } catch (err: any) {
            setError(err.message || 'Failed to load zones.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            loadZones();
        }
    }, [open]);

    const handleDelete = async (zoneId: string) => {
        if (window.confirm('Are you sure you want to delete this zone?')) {
            try {
                await deleteZone(zoneId);
                onZonesUpdated(); // Notify parent to refresh
                loadZones(); // Refresh list in this dialog
            } catch (err: any) {
                alert(`Failed to delete zone: ${err.message}`);
            }
        }
    };

    const handleEdit = (zone: GeoFencingZone) => {
        setSelectedZoneForEdit(zone);
        setOpenEditDialog(true);
    };

    const handleCloseEditDialog = () => {
        setOpenEditDialog(false);
        setSelectedZoneForEdit(null);
    };

    const handleZoneEdited = () => {
        onZonesUpdated(); // Notify parent to refresh
        loadZones(); // Refresh list in this dialog
    };

    return (
        <>
            <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
                <DialogTitle>Manage Geo-fencing Zones</DialogTitle>
                <DialogContent dividers>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
                            <CircularProgress />
                        </Box>
                    ) : error ? (
                        <MuiAlert severity="error">{error}</MuiAlert>
                    ) : zones.length === 0 ? (
                        <Typography variant="body1" color="textSecondary">No geo-fencing zones added yet.</Typography>
                    ) : (
                        <List>
                            {zones.map((zone) => (
                                <ListItem key={zone.id}>
                                    <ListItemText
                                        primary={zone.name}
                                        secondary={`Type: ${zone.type}, Lat: ${zone.latitude}, Lon: ${zone.longitude}, Radius: ${zone.radius}m`}
                                    />
                                    <ListItemSecondaryAction>
                                        <IconButton edge="end" aria-label="edit" onClick={() => handleEdit(zone)}>
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton edge="end" aria-label="delete" onClick={() => handleDelete(zone.id)}>
                                            <DeleteIcon />
                                        </IconButton>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} color="primary">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Re-use AddZoneForm for editing, passing initial data */}
            {selectedZoneForEdit && (
                <AddZoneForm
                    open={openEditDialog}
                    onClose={handleCloseEditDialog}
                    onZoneAdded={handleZoneEdited} // Use onZoneAdded as onZoneEdited
                    initialData={selectedZoneForEdit} // Pass initial data for editing
                />
            )}
        </>
    );
};

export default ZoneManagementDialog;
