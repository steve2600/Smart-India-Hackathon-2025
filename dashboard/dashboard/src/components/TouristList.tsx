import React, { useState } from 'react';
import { Tourist } from '../services/api';
import {
    Chip,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Box,
    Button
} from '@mui/material';
import EFIRModal from './EFIRModal';

interface TouristListProps {
    tourists: Tourist[];
}

const getStatusChip = (status: string) => {
    let color: 'success' | 'warning' | 'error' | 'default' = 'default';
    switch (status) {
        case 'Safe':
            color = 'success';
            break;
        case 'Alert': // Generic alert, could be from panic or other minor issues
            color = 'warning';
            break;
        case 'Flagged': // Inactivity
            color = 'error';
            break;
        case 'Zone Alert': // Geo-fencing
            color = 'warning'; // Orange for zone alerts
            break;
        case 'Speed Anomaly': // New status
            color = 'error'; // Red for critical anomaly
            break;
        case 'Panic':
            color = 'error';
            break;
        default:
            color = 'default';
            break;
    }
    return <Chip label={status} color={color} variant="outlined" />;
};

const TouristList: React.FC<TouristListProps> = ({ tourists }) => {
    const [openEFIRModal, setOpenEFIRModal] = useState(false);
    const [selectedTourist, setSelectedTourist] = useState<Tourist | null>(null);

    const handleOpenEFIRModal = (tourist: Tourist) => {
        setSelectedTourist(tourist);
        setOpenEFIRModal(true);
    };

    const handleCloseEFIRModal = () => {
        setOpenEFIRModal(false);
        setSelectedTourist(null);
    };

    return (
        <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography component="h2" variant="h6" color="primary" gutterBottom>
                Tourist Monitoring
            </Typography>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Safety Score</TableCell>
                            <TableCell>Trip Itinerary</TableCell> {/* New column for Trip Itinerary */}
                            <TableCell>Emergency Contact</TableCell>
                            <TableCell>Last Update</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tourists.map((tourist) => (
                            <TableRow key={tourist.id}>
                                <TableCell>{tourist.name}</TableCell>
                                <TableCell>{getStatusChip(tourist.status)}</TableCell>
                                <TableCell>{tourist.safety_score !== undefined ? tourist.safety_score : 'N/A'}</TableCell>
                                <TableCell>{tourist.trip_itinerary || 'N/A'}</TableCell> {/* Display Trip Itinerary */}
                                <TableCell>{tourist.emergency_contact}</TableCell>
                                <TableCell>
                                    {new Date(tourist.last_location_update).toLocaleString()}
                                </TableCell>
                                <TableCell>
                                    {(tourist.status === 'Flagged' || tourist.status === 'Panic' || tourist.status === 'Zone Alert' || tourist.status === 'Speed Anomaly') && (
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            size="small"
                                            onClick={() => handleOpenEFIRModal(tourist)}
                                        >
                                            E-FIR
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <EFIRModal
                open={openEFIRModal}
                onClose={handleCloseEFIRModal}
                tourist={selectedTourist}
            />
        </Paper>
    );
};

export default TouristList;
