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
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import EFIRModal from './EFIRModal';

interface TouristListProps {
    tourists: Tourist[];
    onViewOnMap: (latitude: number, longitude: number) => void;
    selectedTouristId: string | null;
    onClearSelection: () => void;
    onRefreshTourists: () => void;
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
            color = 'warning';
            break;
        case 'Speed Anomaly':
            color = 'error';
            break;
        case 'Location Anomaly': // New status for sudden drop-off
            color = 'error';
            break;
        case 'Silent': // New status for prolonged inactivity
            color = 'error';
            break;
        case 'Route Deviation': // New status
            color = 'error';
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

const TouristList: React.FC<TouristListProps> = ({ tourists, onViewOnMap, selectedTouristId, onClearSelection, onRefreshTourists }) => {
    const [openEFIRModal, setOpenEFIRModal] = useState(false);
    const [selectedTourist, setSelectedTourist] = useState<Tourist | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const handleOpenEFIRModal = (tourist: Tourist) => {
        setSelectedTourist(tourist);
        setOpenEFIRModal(true);
    };

    const handleCloseEFIRModal = () => {
        setOpenEFIRModal(false);
        setSelectedTourist(null);
    };

    const calculateRemainingTime = (tripEndDate: number | undefined) => {
        if (!tripEndDate) return 'N/A';
        const now = Date.now();
        const timeLeft = tripEndDate - now;

        if (timeLeft <= 0) return 'Trip Ended';

        const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));

        return `${days}d ${hours}h ${minutes}m`;
    };

    

    const statuses = ['All', 'Safe', 'Alert', 'Flagged', 'Zone Alert', 'Speed Anomaly', 'Location Anomaly', 'Silent', 'Route Deviation', 'Panic'];

    const displayedTourists = selectedTouristId
        ? tourists.filter(tourist => tourist.id === selectedTouristId)
        : tourists.filter(tourist => {
            const matchesSearch = tourist.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'All' || tourist.status === statusFilter;
            return matchesSearch && matchesStatus;
        });

    return (
        <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography component="h2" variant="h6" color="primary">
                    Tourist Monitoring
                </Typography>
                {selectedTouristId && (
                    <Button onClick={onClearSelection} variant="outlined" size="small">
                        Show All Tourists
                    </Button>
                )}
            </Box>
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                    label="Search by Name"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ flexGrow: 1 }}
                    disabled={!!selectedTouristId}
                />
                <FormControl size="small" sx={{ minWidth: 120 }} disabled={!!selectedTouristId}>
                    <InputLabel>Status</InputLabel>
                    <Select
                        value={statusFilter}
                        label="Status"
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        {statuses.map(status => (
                            <MenuItem key={status} value={status}>{status}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Safety Score</TableCell>
                            <TableCell>Trip Itinerary</TableCell>
                            <TableCell>Emergency Contact</TableCell>
                            <TableCell>Last Update</TableCell>
                            <TableCell>Trip End</TableCell>
                            <TableCell>Actions</TableCell>
                            <TableCell>Map</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {displayedTourists.map((tourist) => (
                            <TableRow key={tourist.id} sx={{ backgroundColor: tourist.id === selectedTouristId ? '#e3f2fd' : 'inherit' }}>
                                <TableCell>{tourist.name}</TableCell>
                                <TableCell>{getStatusChip(tourist.status)}</TableCell>
                                <TableCell>{tourist.safety_score !== undefined ? tourist.safety_score : 'N/A'}</TableCell>
                                <TableCell>{tourist.trip_itinerary || 'N/A'}</TableCell>
                                <TableCell>{tourist.emergency_contact}</TableCell>
                                <TableCell>
                                    {new Date(tourist.last_location_update).toLocaleString()}
                                </TableCell>
                                <TableCell>{calculateRemainingTime(tourist.trip_end_date)}</TableCell>
                                <TableCell>
                                    {(tourist.status === 'Flagged' || tourist.status === 'Panic' || tourist.status === 'Zone Alert' || tourist.status === 'Speed Anomaly' || tourist.status === 'Route Deviation' || tourist.status === 'Location Anomaly' || tourist.status === 'Silent') && (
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
                                <TableCell>
                                    {tourist.latitude !== undefined && tourist.longitude !== undefined ? (
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={() => {
                                                console.log('View button clicked for tourist:', tourist.name);
                                                onViewOnMap(tourist.latitude!, tourist.longitude!)
                                            }}
                                        >
                                            View
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            disabled
                                        >
                                            No Location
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